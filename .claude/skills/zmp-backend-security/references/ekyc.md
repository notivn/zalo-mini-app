# eKYC — xác thực danh tính điện tử

Mục đích: tích hợp dịch vụ eKYC (vận hành bởi Fiza.ai, công bố trong docs Zalo Mini App) an toàn: luồng, endpoint, mã hoá RSA, chữ ký, IP whitelist, xử lý dữ liệu nhạy cảm.

Nguồn (tất cả cập nhật 9/11/2026):
- `/docs/MA/eKYC/{intro,credentials,encryption,signature,ipWhitelistPolicy,appendix}`
- `/docs/MA/eKYC/apis/{generateSessionID,imageUpload,imageSanityCheck,ocrResult,fraudCheckingResult,logicStatusCheckingResult,faceMatchingResult,selfieFaceMatchingResult,faceRetrievalResult,faceSearchUpload,faceSearchResult,getStatusInfo}`
- Type definitions `zmp-sdk@2.54.0` (không có API eKYC phía client)

Kiểm chứng: 2026-11-27

---

## 1. Tổng quan

[ZALO `eKYC/intro`] Quy trình gồm sanity check, fraud check, logic status check, OCR, face matching, face retrieval, face search. Các bước:
1. Tạo session ID.
2. Upload ảnh cần thiết.
3. Kiểm tra sanity, upload lại nếu không đạt.
4. Lấy kết quả (OCR / Fraud / Logic Status / Liveness / Face Match / Face Retrieval / Face Search).

| Môi trường | Host |
|---|---|
| Development | `https://dev-ekyc-api.fiza.ai` |
| Production | `https://ekyc-api.fiza.ai` |

Liên hệ: `ekyc@fiza.ai`. **Luôn trả HTTP 200**; lỗi nằm ở field `code`:

| `code` | Ý nghĩa |
|---|---|
| `0` | Successful |
| `-1` | Bad request (input sai) |
| `-2` | Unauthorized (sai API key) |
| `-4` | Rate limited |
| `-5` | Internal server error |
| `-7` | Forbidden (vd. IP bị chặn / chưa whitelist) |
| `-8` | Session expired |

**Phía client:** ZMP SDK **không có API eKYC** (không có trong `zmp-sdk@2.54.0` hay docs `/docs/MA/api/`). Mini App chỉ chụp/chọn ảnh (camera, `chooseImage`…) rồi gửi về **backend của bạn**; backend gọi Fiza. Không gọi `*.fiza.ai` từ client: cần `api_key`, private key, và production bị chặn IP. [ZALO + KHUYẾN NGHỊ]

```
Mini App ── màn hình đồng ý eKYC riêng ── chụp ảnh ──► Backend (HTTPS, JWT)
Backend ── POST /v1/api/ekyc-verify/session {consent_info} ──► Fiza → session_id (30')
Backend ── upload (từng image_type) → sanity → (re-upload nếu cần) → result/* ──► Fiza
Backend: verify sign → giải mã data → quyết định → lưu tối thiểu → xoá ảnh gốc
Backend ──► Mini App: chỉ kết quả cần cho UI (đạt / lý do thất bại dễ hiểu)
```

## 2. Credentials

[ZALO `eKYC/credentials`]

| Khoá | Development | Production | Bảo vệ [KHUYẾN NGHỊ] |
|---|---|---|---|
| API Key (header `api_key`) | `test` | Zalo cấp khi tích hợp | bí mật server |
| Secret Key (chữ ký `sign`) | `test` | Zalo cấp khi tích hợp | bí mật server |
| Client's Public Key | cặp khoá test công khai trong docs | **đối tác tạo, gửi cho Zalo** | không bí mật, nhưng phải bảo đảm **toàn vẹn** (lưu fingerprint, kênh gửi tin cậy) — bị thay khoá = server mã hoá dữ liệu cho kẻ khác đọc |
| Client's Private Key | cặp khoá test công khai trong docs | đối tác tự giữ | **bí mật cao nhất** — lộ = đọc được toàn bộ kết quả eKYC |

Cặp khoá test trong docs là **công khai** → chỉ dùng ở dev, không bao giờ dùng cho dữ liệu thật. [KHUYẾN NGHỊ]

## 3. Mã hoá

[ZALO `eKYC/encryption`]
- Server Fiza: `decrypt(request_data, server_private_key)`; `encrypt(response_data, client_public_key)`.
- Thuật toán **RSA**, mode **ECB**, padding **PKCS1Padding**, khoá **2048-bit**, định dạng **Base64 string**.
- RSA-2048 mã hoá tối đa **245 byte**/khối, kết quả luôn **256 byte** → chia khối: mã hoá khối ≤ 245 byte (gợi ý 200), giải mã khối 256 byte, nối kết quả.
- Giải mã `data`: Base64-decode → giải mã bằng Client Private Key → UTF-8 string → JSON.
- Docs mô tả server giải mã **request** bằng private key của nó, nhưng **không** công bố Server Public Key hay field nào của request phải mã hoá → phần mã hoá request là [CHƯA XÁC MINH], hỏi `ekyc@fiza.ai`.

```ts
// server/src/ekyc/crypto.ts
import { constants, createPrivateKey, privateDecrypt } from "node:crypto";

// Docs give keys as Base64 DER strings (PKCS#8 "MIIEv..." for private key)
const clientPrivateKey = createPrivateKey({
  key: Buffer.from(process.env.EKYC_CLIENT_PRIVATE_KEY_B64!, "base64"),
  format: "der",
  type: "pkcs8",
});

export function decryptEkycData<T>(dataB64: string): T {
  const cipher = Buffer.from(dataB64, "base64");
  if (cipher.length % 256 !== 0) throw new Error("invalid ciphertext length");
  const parts: Buffer[] = [];
  for (let i = 0; i < cipher.length; i += 256) {
    parts.push(privateDecrypt({ key: clientPrivateKey, padding: constants.RSA_PKCS1_PADDING }, cipher.subarray(i, i + 256)));
  }
  return JSON.parse(Buffer.concat(parts).toString("utf8")) as T;
}
```

> Từ bản vá bảo mật CVE-2023-46809 (Node 18.19.1 / 20.11.1 / 21.6.2, 02/2024), `privateDecrypt` với `RSA_PKCS1_PADDING` có thể bị từ chối nếu OpenSSL của runtime không hỗ trợ "implicit rejection". Nếu gặp lỗi, kiểm tra runtime trước khi dùng cờ `--security-revert`. [KHUYẾN NGHỊ — kiến thức Node.js, không thuộc docs Zalo; kiểm tra trên runtime thực tế]

## 4. Chữ ký `sign`

[ZALO `eKYC/signature`] "Bên nguồn tạo HMAC(SHA256) từ data và secret key; bên đích so sánh HMAC trong response với HMAC tự tính từ response data + secret key." Các trang API ghi: "`sign` được tạo từ **dữ liệu đã mã hoá** và secret key".

Điểm chưa rõ — phải xác nhận với Fiza trước production:
- Input chính xác: chuỗi Base64 `data` nguyên văn hay bytes sau decode → [CHƯA XÁC MINH]; giả định hợp lý nhất theo câu chữ: HMAC trên chuỗi `data` (Base64) nhận được.
- Ví dụ `sign` trong docs dài **56 ký tự hex = 224 bit** (độ dài của SHA-224), không phải 64 hex của HMAC-SHA256 → ví dụ có thể là placeholder, hoặc thuật toán thật khác mô tả. **Mâu thuẫn trong tài liệu**; kiểm bằng response thật ở dev (`secret = "test"`).
- Request có cần ký không, ký ở field/header nào → **Không có trong tài liệu**.
- `sign` chỉ xuất hiện ở các API **result** (ocr, fraud-check, logic-status, face-matching, selfie-face-matching, face-retrieval, face-search); `session`, `upload`, `sanity`, `get-status-info` không có `sign`.

```ts
// server/src/ekyc/sign.ts — assumption: HMAC-SHA256 over the Base64 `data` string, hex output
import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyEkycSign(dataB64: string, sign: unknown): boolean {
  if (typeof sign !== "string") return false;
  const a = Buffer.from(createHmac("sha256", process.env.EKYC_SECRET_KEY!).update(dataB64).digest("hex"), "utf8");
  const b = Buffer.from(sign, "utf8");
  // compare BYTE lengths: timingSafeEqual throws on unequal lengths (e.g. multibyte input)
  return a.length === b.length && timingSafeEqual(a, b);
}
```

## 5. IP whitelist

[ZALO `eKYC/ipWhitelistPolicy`] Dev: mọi IP. **Production: chỉ IP đã đăng ký**; IP khác → `code: -7`. Quy trình/số lượng IP tối đa: **Không có trong tài liệu** (liên hệ kênh cấp key). Tính cả IP NAT egress, IP dự phòng khi scale. [KHUYẾN NGHỊ]

## 6. API

Tất cả: `POST`, header `api_key` (bắt buộc). Docs liệt kê "Parameters" (session_id, image_type…) tách khỏi "Body" nhưng **không nói rõ là query string hay form** → [CHƯA XÁC MINH], thử query string ở dev.

| API | Endpoint | Parameters | Body | `data` sau giải mã |
|---|---|---|---|---|
| Generate Session ID | `/v1/api/ekyc-verify/session` | `enable_id_doc_fraud` (bool, mặc định `true`), `enable_selfie_liveness` (`true`), `only_face_matching` (`false`) | JSON `{ "consent_info": { "uid", "timestamp" (ms), "ip" } }` (bắt buộc) | `session_id` — **hết hạn sau 30 phút** |
| Image Upload | `/v1/api/ekyc-verify/upload` | `session_id`✓, `image_type`✓, `uid`, `prod_id`, `oa_id`, `app_id` (dùng để encode uid) | `image_bytes` (binary; docs ghi Type `application/json`) | `photo_id` |
| Image Sanity Check | `/v1/api/ekyc-verify/sanity` | `session_id`✓, `image_type`✓ | | `status`, `msg`, `photo_id`, `prob` |
| OCR Result | `/v1/api/ekyc-verify/result/ocr` | `session_id`✓, `image_type`✓ (không có selfie), `uid` | | `status`, `msg`, `photo_id`, `info` |
| Fraud Checking Result | `/v1/api/ekyc-verify/result/fraud-check` | `session_id`✓, `image_type`✓ | | `status`, `msg`, `photo_id`, `prob` |
| Logic Status Checking Result | `/v1/api/ekyc-verify/result/logic-status` | `session_id`✓ | | `status`, `msg`, `info` (`failed_logic` theo từng image_type) |
| Face Matching Result | `/v1/api/ekyc-verify/result/face-matching` | `session_id`✓ | | `status`, `msg`, `issame`, `prob` |
| Selfie Face Matching Result | `/v1/api/ekyc-verify/result/selfie-face-matching` | `session_id`✓ | | `status`, `msg`, `issame`, `prob` |
| Face Retrieval Result | `/v1/api/ekyc-verify/result/face-retrieval` | `session_id`✓ | | `idnum_validation {msg,status}`, `face_validation {msg,status}` (không có nếu idnum fail) |
| Face Search Upload | `/v1/api/ekyc-verify/upload/face-search` | `session_id`✓, `image_type=selfie` | `image_bytes` | `photo_id` |
| Face Search Result | docs ghi **`/v1/api/ekyc-verify/upload/face-search`** (trùng endpoint upload — nhiều khả năng lỗi tài liệu) | `session_id`✓ | | `extra_info` (top-k `{photo_id, prob}`) |
| Get Status Info | `/v1/api/ekyc-verify/get-status-info` | | | `status_description` (map mã → mô tả tiếng Việt) |

`image_type`: `idcard` · `back_idcard` · `driver_license` · `passport` · `front_id_doc` · `back_id_doc` · `selfie` · `base_selfie` · `query_selfie` · `qr` (`qr` có ở upload/sanity/ocr; không có ở fraud-check).

Response API result: `{ code, message, data: "<Base64 encrypted>", sign, request_id }` — `request_id` dùng cho audit. [ZALO]

`consent_info` là **bằng chứng đồng ý**: ghi đúng thời điểm user bấm đồng ý (không phải thời điểm gọi API), `uid` của user, IP thiết bị; lưu kèm phiên bản nội dung đồng ý. [ZALO field + KHUYẾN NGHỊ cách dùng]

## 7. Mã trạng thái (rút gọn)

[ZALO `eKYC/appendix`]

Ảnh giấy tờ (`idcard`, `back_idcard`, `front_id_doc`, `back_id_doc`, `driver_license`, `passport`): `-1` chưa nhận ảnh · `0` thành công · `1` đang xử lý · `2` nhiều giấy tờ · `3` không thấy giấy tờ · `4` lỗi nội bộ · `5` mờ · `6` quá sáng · `7` khuôn mặt trên giấy tờ không hợp lệ · `11` quá tối · `12` không chụp trực tiếp · `13` chói · `14` chụp lại · `15` khuyết góc · `16` sai font · `17` ảnh chụp màn hình · `18` khuôn mặt giả · `19` hai mặt khác nền · `20` loại giấy tờ khác khai báo · `21` thiếu trường thông tin · `22` hai mặt khác loại · `23` loại giấy tờ không chấp nhận · `24`–`29` lỗi QR code/quốc huy (thiếu, nhiều, sai vị trí) · `30` failed logic check · `100` khuôn mặt trong blacklist.

Selfie: `-1`, `0`, `1`, `4` như trên · `9` không phải mặt thật · `10` nhiều khuôn mặt · `51` quá nhỏ · `52` không nhìn thẳng · `53` không hợp lệ · `54` không thấy mặt · `55` khẩu trang · `56` kính mát · `57` nón · `58` mờ · `59` không có ảnh mặt trong dữ liệu Zalo · `60` screenshot · `61` ảnh thẻ · `201`–`207` CCCD/khuôn mặt đã xác thực với số định danh/tên/UID/ngày sinh khác · `208` phát hiện mặt trùng · `209` không có mặt trùng.

Fail logic codes: CCCD `CC_01`–`CC_11` · CMND `CM_01`–`CM_03` · `MIX_01`–`MIX_10` · mặt sau CMND `BACK_CMND_01`–`03` · MRZ `MRZ_1`–`MRZ_4` · GPLX `GPLX_01`–`GPLX_11` · Hộ chiếu `PP_01`–`PP_12`. Nhiều mã báo "Tuổi dưới 16" (`CC_11`, `CM_03`, `MIX_10`, `GPLX_11`, `PP_12`).

Hiển thị cho người dùng: map mã → thông điệp tiếng Việt dễ hiểu (có sẵn qua `get-status-info`), không hiện mã trần. [KHUYẾN NGHỊ]

## 8. Xử lý dữ liệu

eKYC xử lý ảnh giấy tờ tuỳ thân, ảnh khuôn mặt, số định danh — nhóm dữ liệu cá nhân **nhạy cảm**; căn cứ pháp lý cụ thể xem skill tuân thủ/pháp lý của kit. [KHUYẾN NGHỊ]

Kỹ thuật [KHUYẾN NGHỊ]:
- [ ] Toàn bộ gọi Fiza ở backend; `api_key`, Secret Key, Client Private Key trong secret manager.
- [ ] Verify `sign` (sau khi xác nhận thuật toán) **trước** khi tin `data`; `code ≠ 0` → không giải mã, xử lý lỗi.
- [ ] Dữ liệu đã giải mã không vào log/APM/crash reporter/analytics; chỉ log `request_id`, `code`, `status`.
- [ ] Ảnh gốc: xoá ngay khi có kết quả, hoặc lưu mã hoá có thời hạn + job tự xoá.
- [ ] Chỉ lưu kết quả tối thiểu cần cho nghiệp vụ (vd. `verified: true`, thời điểm, `request_id`), không lưu toàn bộ OCR nếu không cần.
- [ ] Session 30 phút: hết hạn (`-8`) → tạo session mới, không tái dùng.
- [ ] Rate limit endpoint eKYC của bạn (mỗi user/IP) — Fiza trả `-4` khi bị giới hạn.
- [ ] Xoá dữ liệu eKYC khi nhận `user.revoke.consent` (xem `open-api-webhook.md`).

Tuân thủ & UX [KHUYẾN NGHỊ]:
- [ ] Màn hình đồng ý **riêng** cho eKYC (không gộp điều khoản chung): thu thập gì, mục đích, bên xử lý (Fiza.ai — bên thứ ba), thời hạn lưu.
- [ ] Đánh giá nghiệp vụ có thực sự cần eKYC; có phương án nhẹ hơn thì dùng.
- [ ] Có kênh hỗ trợ thủ công khi eKYC thất bại nhiều lần.
