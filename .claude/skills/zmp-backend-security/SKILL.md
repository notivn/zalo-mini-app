---
name: zmp-backend-security
description: Backend và bảo mật cho Zalo Mini App - xác thực người dùng qua graph.zalo.me với appsecret_proof, đổi token getPhoneNumber/getLocation, phiên JWT, CORS h5.zdn.vn; Checkout SDK (createOrder, purchase, công thức MAC HMAC-SHA256, webhook callback/notify, getOrderStatus, updateOrderStatus, hoàn tiền); Open API, webhook x-zevent-signature, user.revoke.consent; gửi thông báo (tin UID, ZNS); Tin nhắn hành trình (Journey Message, oaMessageToken, interactToken); eKYC (RSA, sign, IP whitelist); bộ luật bảo mật. Dùng khi viết hoặc rà soát server, đăng nhập, thanh toán, webhook, eKYC, xử lý PII. Keywords - đăng nhập, xác thực, bảo mật, thanh toán, chữ ký, hoàn tiền, số điện thoại, login, auth, access token, appsecret_proof, payment, checkout, MAC, webhook, signature, refund, journey message, eKYC, CORS, secret key, security audit.
---

# Backend & bảo mật cho Zalo Mini App

Kiểm chứng với docs.zaloplatforms.com ngày 2026-11-27 (trang cập nhật 9/11/2026), `zmp-sdk@2.54.0`, `zmp-openapi-nodejs@2.4.3`.

## Khi nào dùng

- Viết/sửa endpoint backend phục vụ Mini App: đăng nhập, liên kết số điện thoại, vị trí, tạo đơn, webhook.
- Tích hợp Checkout SDK, Open API, gửi thông báo OA/ZNS, Tin nhắn hành trình, eKYC.
- Rà soát bảo mật trước khi phát hành (secret lọt bundle, MAC ở client, webhook không verify, log PII).

## Mô hình tin cậy — nhớ trước mọi thứ

- Mini App là JS chạy trên máy người dùng: mọi giá trị client gửi lên (userId, amount, kết quả thanh toán) đều **giả mạo được**. Ranh giới tin cậy là **backend của bạn**. [KHUYẾN NGHỊ]
- Mọi API cần secret/private key là API **server-to-server**; gọi từ Mini App là "lỗ hổng bảo mật lớn" và còn bị CORS/IP chặn. [ZALO `intro/getting-started/frequently-solved-issues`]
- Ba câu hỏi cho mỗi tính năng: client nói dối thì sao? secret nào tham gia, có chạm client không? request bị gửi lại 100 lần thì sao?

## Luồng xác thực

```
Mini App                      Backend của bạn                         Zalo
getAccessToken() ──token──►  proof = hex(HMAC_SHA256(appSecret, token))
                             GET https://graph.zalo.me/v2.0/me?fields=id,name,picture
                                 headers: access_token, appsecret_proof ──────►
                             ◄────────── { id, name, picture, error: 0 } ───────
                             id = danh tính thật → upsert → JWT của bạn
◄──── JWT (lưu nativeStorage, gửi Authorization: Bearer) ────
getPhoneNumber() → {token}   GET https://graph.zalo.me/v2.0/me/info
  (1 lần, 2 phút) ──────►        headers: access_token, code=<token>, secret_key ─►
                             ◄────────── { data: { number: "84..." }, error: 0 } ─
```

Chi tiết, mã lỗi 114–119, CORS, code mẫu: [references/auth-flow.md](references/auth-flow.md).

## Bẫy hay gặp nhất

| # | Bẫy | Đúng | Nhãn |
|---|---|---|---|
| 1 | Coi `getPhoneNumber()` trả số điện thoại | Trả **token** (1 lần, hết hạn 2 phút); server đổi qua `/v2.0/me/info` | [ZALO] |
| 2 | Gọi `/v2.0/me` thiếu `appsecret_proof` | Bắt buộc từ 01/01/2024 | [ZALO] |
| 3 | `Access-Control-Allow-Origin: https://h5.zdn.vn,http://localhost:3000` hoặc quên `OPTIONS` | Echo **một** origin; trả lời preflight; cho phép header `Authorization` | [ZALO FAQ] |
| 4 | Dùng cookie/localStorage cho phiên | Mini App không hỗ trợ LocalStorage/SessionStorage/Cookie → header + `nativeStorage` | [ZALO] |
| 5 | Tính MAC ở client / nhúng PrivateKey | MAC chỉ ở Merchant Server; **bắt buộc từ ZMP SDK 2.45.0** | [ZALO] |
| 6 | Sai chuỗi MAC | `createOrder` & `overallMac`: sort key A→Z, object → `JSON.stringify`; callback `mac`: thứ tự cố định; API server-to-server có `&privateKey=` cuối chuỗi | [ZALO + MAC Debug Tool] |
| 7 | Đánh dấu "đã trả tiền" từ `PaymentDone`/`checkTransaction` | Chỉ từ callback đã verify `mac` + `overallMac` + đối chiếu `amount`, hoặc `getOrderStatus` | [ZALO] |
| 8 | Xử lý callback trùng hai lần | UNIQUE `transId`, cùng transaction với cập nhật đơn; trùng → `returnCode: 2` | [ZALO + KHUYẾN NGHỊ] |
| 9 | Chờ callback mãi | 20 phút không có → `getOrderStatus`; phản hồi lỗi thì Zalo **không** callback lại | [ZALO] |
| 10 | Webhook Open API không verify | `x-zevent-signature = hex(SHA256(giá trị nối theo key A→Z + API_KEY))` | [ZALO] |
| 11 | Bỏ qua `user.revoke.consent` | Xoá/khử nhận dạng dữ liệu, có retry + audit | [ZALO sự kiện] |
| 12 | Quên khai báo IP | Open API bắt buộc IP Access (`-113`); eKYC prod chỉ IP whitelist (`-7`) | [ZALO] |

## Bí mật — không bao giờ rời backend

Zalo App Secret Key · Checkout PrivateKey · khoá ZaloPay/MoMo/VNPay/PayME · Open API Key / Partner API Key · OA access/refresh token · `oaMessageToken` · eKYC API Key, Secret Key, Client Private Key.

## Bảng endpoint

| Việc | Method + URL | Nhãn |
|---|---|---|
| Profile user | `GET https://graph.zalo.me/v2.0/me` | [ZALO] |
| Đổi token SĐT/vị trí | `GET https://graph.zalo.me/v2.0/me/info` | [ZALO] |
| Trạng thái đơn | `GET https://payment-mini.zalo.me/api/transaction/get-status` | [ZALO] |
| Cập nhật trạng thái đơn | `POST https://payment-mini.zalo.me/api/transaction/{Mini-App-ID}/{cod-callback-payment\|bank-callback-payment\|custom-callback-payment\|purchase-payment}` | [ZALO] |
| Hoàn tiền / trạng thái hoàn | `POST https://payment-mini.zalo.me/api/refund/create` · `GET https://payment-mini.zalo.me/api/refund` | [ZALO] |
| VNPay IPN (cấu hình ở VNPay) | `https://payment-mini.zalo.me/api/transaction/{Mini-App-ID}/vnp-ipn` | [ZALO] |
| Gửi Tin nhắn hành trình | `POST https://openapi.zalo.me/v3.0/oa/message/platformtemplate` | [ZALO] |
| OA access token | `POST https://oauth.zaloapp.com/v4/oa/access_token` | [ZALO docs OA] |
| Open API (qua SDK) | `https://openapi.mini.zalo.me/apps/...` | [KHUYẾN NGHỊ — từ mã nguồn SDK, không có trong docs] |
| eKYC | `https://ekyc-api.fiza.ai/v1/api/ekyc-verify/*` (dev: `dev-ekyc-api.fiza.ai`) | [ZALO] |
| IP nguồn callback Checkout | `118.102.2.29`, `49.213.78.2` | [ZALO] |

## Định tuyến

| Cần làm | Đọc |
|---|---|
| Đăng nhập, `appsecret_proof`, đổi SĐT/vị trí, mã lỗi Graph, JWT, CORS, code Node/TS | [references/auth-flow.md](references/auth-flow.md) |
| Thanh toán: createOrder/purchase, MAC từng API, PaymentDone, callback/notify, getOrderStatus, updateOrderStatus, refund, Checkout Popup (chuyển khoản Beta), mã lỗi, sandbox | [references/checkout-sdk.md](references/checkout-sdk.md) |
| Open API (key, IP, scope, stats, SDK/HTTP), webhook + chữ ký, `user.revoke.consent`, tin UID vs ZNS, Partner API, mã lỗi | [references/open-api-webhook.md](references/open-api-webhook.md) |
| Tin nhắn hành trình: Function Button → `interactToken` → `oaMessageToken` → template 104000 | [references/journey-message.md](references/journey-message.md) |
| eKYC: session, upload, kết quả, RSA/ECB/PKCS1, `sign`, IP whitelist, mã trạng thái, xử lý dữ liệu nhạy cảm | [references/ekyc.md](references/ekyc.md) |
| Checklist audit 30 luật, lệnh grep, mức độ nghiêm trọng | [references/security-rules.md](references/security-rules.md) |

## Điểm chưa xác minh cần nhớ

- Thời hạn access token của `getAccessToken()` — không có trong tài liệu.
- Vị trí tham số (query/body) của các API `payment-mini.zalo.me` — docs để trống mục Headers.
- Mã "đã hoàn tiền" trong `updateOrderStatus`: `0` (trang API) vs `2` (bảng mã lỗi `-2105`) — kit theo `0`.
- Thuật toán/input chính xác của `sign` eKYC (ví dụ trong docs dài 56 hex ≠ SHA-256).
- `oaMessageToken` trả về ở đâu trong phản hồi `updateOrderStatus`.
