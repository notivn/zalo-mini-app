# Luật bảo mật backend + client cho Zalo Mini App

Mục đích: checklist đánh số để viết và rà soát code. Mỗi luật có nhãn nguồn, lý do ngắn và cách kiểm.

Nguồn: `/docs/MA/intro/best-practices/{authen-user,call-restful-api}`, `/docs/MA/intro/getting-started/frequently-solved-issues`, `/docs/MA/api/user/user-information/*`, `/docs/MA/checkoutSdk/**`, `/docs/MA/openApis/**`, `/docs/MA/eKYC/**`, `/docs/MA/journeyMessage/**` (đều cập nhật 9/11/2026).

Kiểm chứng: 2026-11-27

Nhãn: `[ZALO]` docs chính thức nói rõ · `[KHUYẾN NGHỊ]` thực hành tốt/suy luận (có lý do).

---

## A. Bí mật & ranh giới tin cậy

**1. Bí mật chỉ ở server.** [ZALO] Gồm: Zalo App Secret Key · Checkout `PrivateKey` · khoá Provider (ZaloPay Key1/Key2, MoMo Secret/Access Key, VNPay `vnp_HashSecret`, PayME Secret Key) · Open API Key · Partner API Key · OA access/refresh token · `oaMessageToken` · eKYC API Key, Secret Key, Client Private Key. Docs: "tuyệt đối không lưu trữ PrivateKey tại Mini App" (`apis/createOrder`); gọi API cần private key/app secret từ Mini App là "lỗ hổng bảo mật lớn" (FAQ).
Kiểm: build rồi `grep -riE "secret|private_?key|hash_?secret|api_?key" dist/`; `grep -rnE "createHmac|createHash|HmacSHA256|crypto\.subtle" src/` phải rỗng.

**2. Không tin danh tính do client khai báo.** [ZALO] Backend tự gọi `GET graph.zalo.me/v2.0/me` với `access_token` + `appsecret_proof`, dùng `id` trả về (`authen-user`). `getUserID()`/`getUserInfo()` ở client chỉ để hiển thị.
Kiểm: không handler nào dùng `req.body.userId/phone/zaloId` làm khoá tài khoản.

**3. `appsecret_proof = hex(HMAC_SHA256(appSecret, accessToken))`, tính ở server mỗi request.** [ZALO, bắt buộc từ 01/01/2024]

**4. Số điện thoại/vị trí chỉ lấy qua token → server.** [ZALO] `getPhoneNumber`/`getLocation` trả **token** (1 lần, 2 phút); server đổi tại `graph.zalo.me/v2.0/me/info` với `access_token`, `code`, `secret_key`. Không bao giờ nhận số điện thoại/toạ độ "thô" từ client làm dữ liệu tin cậy.

**5. Gọi mọi API server-to-server từ backend.** [ZALO FAQ] `/me/info`, gửi thông báo, toàn bộ Open API, `getOrderStatus`, `updateOrderStatus`, `createRefund`, `getRefundStatus`, Journey Message, eKYC. Kiểm: `grep -rn "graph.zalo.me\|payment-mini.zalo.me\|openapi.mini.zalo.me\|openapi.zalo.me\|fiza.ai" src/` phải rỗng.

## B. Phiên & transport

**6. Xác thực qua header, không cookie/web storage.** [ZALO `call-restful-api`] Mini App không hỗ trợ LocalStorage, SessionStorage, Cookie → `Authorization: Bearer <jwt>`; lưu JWT bằng `nativeStorage`.

**7. Phiên riêng bằng JWT hạn ngắn.** [ZALO khuyến nghị JWT; chi tiết là KHUYẾN NGHỊ] Verify chữ ký + `exp` mọi request; refresh token xoay vòng, lưu hash; không PII trong payload; không dùng Zalo access token làm phiên dài hạn (thời hạn của nó không được công bố).

**8. HTTPS có domain, SSL còn hạn.** [ZALO FAQ] `https://<IP>` và `http://` đều hỏng trong Mini App. Callback/notify/webhook URL cũng phải HTTPS public. [KHUYẾN NGHỊ]

**9. CORS: echo đúng 1 origin `https://h5.zdn.vn`, trả lời preflight `OPTIONS`, cho phép header `Authorization`.** [ZALO FAQ] Không ghép nhiều origin trong một header; không `*` ở production [KHUYẾN NGHỊ].

**10. CORS không phải xác thực.** [KHUYẾN NGHỊ] CORS chỉ ràng buộc trình duyệt; curl/script bỏ qua. Mọi endpoint vẫn cần JWT + kiểm quyền sở hữu tài nguyên (chống IDOR: `order.userId === session.userId`).

## C. Thanh toán

**11. MAC chỉ tính ở server; bắt buộc từ ZMP SDK 2.45.0.** [ZALO] Thiếu MAC → Checkout SDK không xử lý request. Client chỉ chuyển tiếp params + `mac` do backend trả về, nguyên văn.

**12. Số tiền do server quyết định.** [KHUYẾN NGHỊ] `amount`, `item` lấy từ DB/giỏ hàng phía server, không lấy từ client. Callback: **đối chiếu `amount` với đơn trong DB** [ZALO `webhooks/callback`].

**13. Kết quả phía client chỉ để điều hướng UI.** [ZALO `overview/maResult`] `PaymentDone`/`checkTransaction`/`PaymentClose` không bao giờ đánh dấu "đã thanh toán". Nguồn sự thật: callback đã verify hoặc `getOrderStatus`.

**14. Verify cả `mac` và `overallMac` của callback; `mac` của notify.** [ZALO] So sánh hằng thời gian (`crypto.timingSafeEqual`), không `===`; so **độ dài byte** của hai Buffer trước khi gọi — `timingSafeEqual` ném lỗi khi lệch độ dài (chuỗi có ký tự nhiều byte cùng `.length` vẫn lệch), trong handler async của Express 4 lỗi này làm treo request/sập process. [KHUYẾN NGHỊ — chống timing attack]

**15. Idempotency theo `transId`.** [ZALO: trả `returnCode: 2` khi trùng `transId`] Ràng buộc UNIQUE ở DB, ghi `transId` và cập nhật đơn trong **cùng transaction** [KHUYẾN NGHỊ — chống TOCTOU và đơn "treo" khi lỗi giữa chừng].

**16. Đối soát chủ động.** [ZALO] 20 phút không có callback → `getOrderStatus`. Docs ghi phản hồi thất bại thì "không callback lại" → job quét đơn `pending` là bắt buộc. [KHUYẾN NGHỊ]

**17. Giới hạn nguồn webhook thanh toán.** [ZALO] Whitelist IP Checkout SDK Server `118.102.2.29`, `49.213.78.2` cho callback. IP allowlist là lớp phụ, **không thay** verify MAC. [KHUYẾN NGHỊ]

**18. Hoàn tiền/cập nhật trạng thái là thao tác đặc quyền.** [KHUYẾN NGHỊ] Chỉ gọi `createRefund`/`updateOrderStatus` từ job/admin có phân quyền + audit log; `refund.amount ≤ số đã thu − đã hoàn`; idempotency key cho mỗi yêu cầu hoàn.

## D. Webhook & sự kiện

**19. Verify `x-zevent-signature` trước mọi xử lý.** [ZALO] `hex(SHA256(nối giá trị theo key A→Z + API_KEY))`. Sai → 401, không xử lý, ghi log (không log payload).

**20. Chống replay webhook.** [KHUYẾN NGHỊ] Chữ ký Zalo không có nonce → kiểm `timestamp` trong cửa sổ cho phép + khoá idempotency theo `(event, appId, userId/versionId, timestamp)`.

**21. Xử lý `user.revoke.consent`.** [ZALO sự kiện; cách xử lý là KHUYẾN NGHỊ] Ack nhanh, job có retry xoá/khử nhận dạng dữ liệu, audit log không PII. Bỏ qua sự kiện là lỗi tuân thủ.

## E. Dữ liệu cá nhân

**22. Không log bí mật & PII.** [KHUYẾN NGHỊ] Cấm trong log/APM/analytics: access token, `appsecret_proof`, secret/private key, MAC, `oaMessageToken`, số điện thoại, toạ độ, số giấy tờ, ảnh khuôn mặt, kết quả OCR. Log `hash(zaloUserId)`, mã lỗi, request id.

**23. Thu thập tối thiểu, xin quyền đúng lúc.** [ZALO `getPhoneNumber`, `authen-user`] Chỉ xin SĐT/vị trí khi user dùng tính năng cần nó; nếu bắt buộc, onboarding nêu lý do/mục đích. Luồng xin quyền mơ hồ → bị từ chối duyệt (Điều khoản 5.3.3 bản 25/09/2026; docs API còn ghi số cũ "3.3.4").

**24. Tôn trọng `isSensitive`.** [ZALO `getUserInfo`, Graph `/me`] `true` → nhóm người dùng cần xác minh và xử lý dữ liệu theo quy định (trẻ em, người khuyết tật…). Có nhánh xử lý riêng (vd. hạn chế marketing/profiling). [KHUYẾN NGHỊ cách xử lý]

**25. eKYC: giải mã chỉ ở server, verify `sign`, xoá ảnh gốc sớm.** [ZALO cơ chế; KHUYẾN NGHỊ vận hành] Cặp khoá test trong docs là công khai — cấm dùng cho dữ liệu thật.

## F. Lạm dụng & vận hành

**26. Rate limit.** [KHUYẾN NGHỊ] Theo user + IP cho `/auth/*`, đổi SĐT, tạo đơn, eKYC, gửi tin. Phía Zalo cũng giới hạn: Open API `-103`/`-109`, Checkout `-2003`, eKYC `-4`, SDK `-203` → backoff có jitter.

**27. Validate input ở server.** [KHUYẾN NGHỊ] Schema (zod/valibot…) cho mọi body; giới hạn độ dài token; từ chối field lạ ở endpoint tạo đơn (vì mọi key đều đi vào MAC).

**28. Timeout + không chặn luồng.** [KHUYẾN NGHỊ] Mọi call ra Zalo/Fiza có timeout (8–10s); webhook ack nhanh, xử lý nặng qua hàng đợi.

**29. IP egress ổn định & được khai báo.** [ZALO] Open API bắt buộc khai báo IP (`-113`); eKYC production chỉ IP whitelist (`-7`). Graph API có thể giới hạn thông tin nếu IP ngoài Việt Nam (`-501`, docs Social).

**30. Tách môi trường.** [KHUYẾN NGHỊ] Khoá, callback URL (`sandboxCallbackUrl` riêng), phương thức `*_SANDBOX`, host eKYC dev/prod tách biệt; không đem khoá production vào môi trường test.

---

## Lệnh audit nhanh

```bash
# secrets / crypto in client bundle (must be empty)
npm run build && grep -riE "secret|private_?key|hash_?secret|api_?key" dist/ | grep -v "\.map"
grep -rnE "createHmac|createHash|HmacSHA256|crypto\.subtle" src/
# client calling server-to-server hosts (must be empty)
grep -rnE "graph\.zalo\.me|payment-mini\.zalo\.me|openapi\.mini\.zalo\.me|openapi\.zalo\.me|fiza\.ai" src/
# forbidden web storage / cookies
grep -rnE "localStorage|sessionStorage|document\.cookie" src/
# wildcard CORS / signature compared with ===
grep -rnE "Access-Control-Allow-Origin.*\*|origin:\s*['\"]\*" server/
grep -rnE "(mac|overallMac|signature|sign)\s*===?\s" server/
# logging raw bodies or tokens
grep -rnE "(console\.log|logger\.\w+)\(.*(req\.body|accessToken|token|phone|secret)" src/ server/
```

## Mức độ nghiêm trọng

| Mức | Ví dụ | Xử lý |
|---|---|---|
| Nghiêm trọng | Secret/PrivateKey trong bundle · MAC tính ở client · tin `userId`/`amount` từ client · webhook không verify · đánh dấu đã trả tiền từ sự kiện client | Chặn phát hành |
| Cao | Không đối chiếu `amount` · thiếu idempotency `transId` · log PII/token · so sánh chữ ký bằng `===` · chưa xử lý `user.revoke.consent` · CORS `*` production · thiếu kiểm quyền sở hữu (IDOR) | Sửa trước production |
| Trung bình | Thiếu job đối soát · JWT hạn dài · thiếu rate limit · thiếu kiểm `timestamp` webhook | Lên kế hoạch có mốc |
| Thấp | Thông điệp lỗi chưa thân thiện · audit log thiếu chi tiết | Cải thiện dần |
