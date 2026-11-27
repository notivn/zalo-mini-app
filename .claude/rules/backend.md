---
paths:
  - "server/**"
  - "backend/**"
  - "functions/**"
  - "api/**"
---

# Luật khi sửa backend phục vụ Zalo Mini App

Backend là **ranh giới tin cậy duy nhất**. Mọi giá trị từ client (userId, số điện thoại, số tiền, trạng thái thanh toán) đều có thể bị giả mạo.
Chi tiết, công thức và code mẫu: skill `zmp-backend-security` (`.agents/skills/zmp-backend-security/`).

## Bắt buộc

1. **Secret chỉ ở đây**, đọc từ biến môi trường / secret manager, không commit: App Secret Key (Zalo App), Checkout SDK Private Key, Open API Key, eKYC secret/private key, khóa ký JWT. `[ZALO]`
2. **Định danh người dùng**: nhận access token từ `getAccessToken()` → gọi `GET https://graph.zalo.me/v2.0/me` với header `access_token` + `appsecret_proof = hex(HMAC_SHA256(appSecret, accessToken))`. Chỉ `id` trả về từ Zalo là danh tính thật. `[ZALO intro/best-practices/authen-user]` → `references/auth-flow.md`
3. **Số điện thoại / vị trí**: client chỉ gửi `token` (dùng 1 lần, hết hạn nhanh). Đổi ngay tại `GET https://graph.zalo.me/v2.0/me/info` với header `access_token`, `code`, `secret_key`. Lỗi `119` = token đã dùng. `[ZALO api/user/user-information/getPhoneNumber]`
4. **CORS**: trả đúng **một** origin khớp request (`https://h5.zdn.vn`; thêm `http://localhost:<port>` khi dev), xử lý cả preflight `OPTIONS`, cho phép header `Authorization`. Không `*`, không nối nhiều origin bằng dấu phẩy. CORS không thay thế xác thực. `[ZALO intro/getting-started/frequently-solved-issues]`
5. **Chỉ HTTPS với domain và SSL hợp lệ** — Mini App chạy trong Secure Context. `[ZALO]`
6. **Thanh toán (Checkout SDK)**: mọi `mac` tính bằng HMAC-SHA256 với Private Key **ở server** (bắt buộc từ ZMP SDK 2.45.0). Không coi đơn đã thanh toán dựa vào kết quả phía client — chỉ tin callback đã xác minh `mac`/`overallMac` hoặc `getOrderStatus`. Đối chiếu số tiền với DB; xử lý idempotent theo mã giao dịch. **Zalo không gọi lại callback khi bạn trả lỗi** → phải có job đối soát bằng `getOrderStatus`. `[ZALO checkoutSdk/*]` → `references/checkout-sdk.md`
7. **Webhook Open API**: xác minh `x-zevent-signature` trước khi xử lý. Sự kiện `user.revoke.consent` → xóa thật dữ liệu cá nhân của user đó. `[ZALO openApis/*]` → `references/open-api-webhook.md`
8. **Dữ liệu nhận từ Zalo phải được xử lý và lưu trữ tại Việt Nam**; hệ thống nhận dữ liệu có IP ngoài Việt Nam bị cấm theo Điều khoản sử dụng. Graph API có thể giới hạn thông tin (lỗi `-501`) khi IP server ở nước ngoài. `[ZALO]` → skill `zmp-release` / `references/pdpd-compliance.md`
9. **Không log PII/secret** dạng rõ: access token, `appsecret_proof`, secret, MAC, số điện thoại, tọa độ, dữ liệu eKYC. `[LUẬT 91/2025/QH15]` `[KHUYẾN NGHỊ]`
10. Validate mọi input bằng schema; rate limit theo user và IP; idempotency key cho thao tác tạo đơn / trừ tiền / gửi tin. `[KHUYẾN NGHỊ]`

Đầy đủ 30 luật + lệnh grep kiểm toán: `.agents/skills/zmp-backend-security/references/security-rules.md`.
