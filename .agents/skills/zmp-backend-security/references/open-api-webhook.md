# Open API, webhook sự kiện và gửi thông báo

Mục đích: cấu hình và gọi Open API của Zalo Mini App, nhận + xác minh webhook (`x-zevent-signature`), xử lý `user.revoke.consent`, chọn kênh gửi thông báo (tin UID / ZNS / Tin nhắn hành trình).

Nguồn (cập nhật 9/11/2026 trừ khi ghi khác):
- `/docs/MA/openApis/intro`, `errorCode`
- `/docs/MA/openApis/open/{intro,intergration-process}`, `open/apis/{setUpClient,stats}`, `open/webhook/{intergration-webhook,verifysignature,eventRevokeAndRemoveUserData}`
- `/docs/MA/openApis/partner/**` (21 trang: `intro`, `intergration-process`, `apis/*`, `kyb/*` (05/03/2026), `webhook/*`) — **đọc được công khai** (HTTP 200), không bị chặn
- `/docs/MA/openApis/notification/apis/send`, `/docs/MA/intro/send-notification`
- `/docs/MA/api/permission/requestSendNotification`, `/docs/MA/api/zalo/{interactOA,followOA}`
- `/docs/OA/bat-dau/xac-thuc-va-uy-quyen-cho-ung-dung-new` (OA access token)
- Mã nguồn npm `zmp-openapi-nodejs@2.4.3` (SDK chính thức, publish 2026-10-22) — dùng cho endpoint/header thô

Kiểm chứng: 2026-11-27

---

## 1. Hai nhóm đối tượng

[ZALO `openApis/intro`]

| Nhóm | Lấy key thế nào | Được gì |
|---|---|---|
| Cá nhân/doanh nghiệp tự phát triển Mini App | Tự tạo **API Key** trong trang Quản lý Zalo App → Open APIs | Webhook (một số sự kiện cơ bản), thống kê (`stats`) |
| Đối tác giải pháp (có thoả thuận chính thức) | Zalo cấp cặp **Partner API Key + Partner Id** | Tạo/quản lý hàng loạt Mini App, deploy, xét duyệt, publish, quyền, API Domain, QR short link, Checkout SDK settings, KYB, đủ loại webhook |

## 2. Cấu hình Open API (nhóm tự phát triển)

[ZALO `open/intergration-process`] Trang Quản lý Zalo App → chọn app → **Open APIs** → Quản lý APIs:
- **IP Access — bắt buộc** khai báo IP server/gateway; gọi từ IP khác → `-113 Invalid IP`.
- **Webhook URL** — nhận thông báo thay đổi liên quan Mini App.
- **Scopes**: `apps.send.notification` (gửi thông báo qua **OA chung của Zalo Mini App**) · `apps.get.stats`.
- Bấm Cập nhật → hệ thống sinh **API Key** tương ứng.

Scope đối tác [ZALO `partner/intergration-process`]: `apps.create`, `apps.getlist`, `apps.deploy`, `apps.versions`, `apps.request.publish`, `apps.publish`, `apps.request.permission`, `apps.get.stats`, `apps.get.payment.channels`, `apps.create.update.payment.channels`. **Mọi API có rate limit theo từng Zalo App**, con số xem trong phần Quản lý APIs (không công bố trong docs).

## 3. SDK và HTTP thô

| SDK | Phiên bản | Nguồn |
|---|---|---|
| Java `com.vng.zalo:zalo-miniapp-openapi-sdk` (jar tải tay, `scope=system`) | 2.4.0 (trang Open) / **2.4.1** (trang Partner) — hai trang lệch nhau | [ZALO] |
| Node.js `zmp-openapi-nodejs` | npm `latest` = **2.4.3** | [ZALO trang setUpClient + npm] |

`OpenAPIClient(apiKey, zaloAppId, proxy?)` · `PartnerClient(partnerApiKey, partnerId, proxy?)` — docs khuyên tạo **một instance tĩnh** dùng chung. [ZALO]

HTTP thô (đọc từ mã nguồn `zmp-openapi-nodejs@2.4.3`, **không có trong tài liệu** → [KHUYẾN NGHỊ: ưu tiên dùng SDK; nếu tự gọi, đối chiếu lại khi SDK đổi phiên bản]):

| Client | Base | Header xác thực |
|---|---|---|
| OpenAPIClient | `https://openapi.mini.zalo.me` + `/apps/...` | `X-Api-Key: Bearer <API_KEY>`, `X-Zalo-AppID: <ZALO_APP_ID>` |
| PartnerClient | `https://openapi.mini.zalo.me/partners/apps/...` | `X-Partner-Api-Key: Bearer <PARTNER_API_KEY>`, `X-Partner-Id: <PARTNER_ID>` |
| OpenAPIClientV2 (partner) | `https://openapi.mini.zalo.me/v2/apps/...` | như PartnerClient |

Ví dụ: thống kê = `GET /apps/{miniAppId}/stats?type=...&startTime=...&endTime=...`.

## 4. Thống kê (`getStats`)

[ZALO `open/apis/stats`]

| Tham số | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `miniAppId` | long | ✓ | |
| `type` | string | ✓ | `overview` · `utm-sources` · `access-traffic` · `traffic-by-sources` · `traffic-by-zalo-sources` · `platform` · `age` · `gender` · `avg-used-time` · `used-time` |
| `startTime` | long (ms) | ✓ | **đúng 0h (UTC+7)** của ngày bắt đầu |
| `endTime` | long (ms) | ✓ | bất kỳ trong ngày, tự làm tròn đến cuối ngày |
| `utmSource`, `utmCampaign`, `os` | string | tuỳ `type` | |

Khoảng truy vấn **≤ 90 ngày**. Docs ghi phản hồi `{ err, msg, data }`; mã nguồn SDK Node đọc `{ error, message, ...data }` → chênh lệch tên field, code nên chịu được cả hai. [ZALO + quan sát SDK]

## 5. Webhook sự kiện

### 5.1 Đặc tả chung

[ZALO `open/webhook/*`, `partner/webhook/*`] `POST` tới Webhook URL · `Content-Type: application/json` · header **`X-ZEvent-Signature`** (trang verify viết `x-zevent-signature`; header HTTP không phân biệt hoa thường).

| Sự kiện | Ai nhận | Payload |
|---|---|---|
| `user.revoke.consent` | Open + Partner | `{ event, appId, userId, timestamp }` — người dùng rút lại sự đồng ý **và xoá dữ liệu** sử dụng Mini App |
| `versions.review.done` | Partner | `{ event, appId, versionId (int), status (0 duyệt / -1 từ chối), description?, timestamp }` |

(JSON ví dụ trong docs thiếu dấu phẩy sau `appId` và có `"description": "".` — lỗi đánh máy, payload thật là JSON hợp lệ.)

### 5.2 Công thức chữ ký (đã kiểm chứng với mã nguồn SDK)

```
content   = nối GIÁ TRỊ của mọi field trong body, theo key sort A→Z,
            value kiểu object → JSON.stringify(value), KHÔNG ký tự phân cách
signature = hex( SHA256( content + API_KEY ) )      // SHA-256 thường, KHÔNG phải HMAC
```
- `API_KEY` = Open API Key; với đối tác giải pháp = **Partner API Key**. [ZALO]
- SDK Node ném lỗi nếu body không phải object hoặc `timestamp < 0`. [mã nguồn SDK]
- Công thức không có nonce/không ràng buộc thời gian → có thể bị **replay** nếu payload lộ. Tự kiểm `timestamp` (cửa sổ vài phút) và idempotency theo `(event, appId, userId|versionId, timestamp)`. [KHUYẾN NGHỊ]
- Tính trên **object JSON đã parse** đúng như nhận được (đừng ép kiểu trước khi verify: `versionId: 101` → `"101"` vẫn ra cùng chuỗi, nhưng xoá/thêm field sẽ làm lệch).

```ts
// server/src/zalo/zevent.ts
import { createHash, timingSafeEqual } from "node:crypto";

export function zeventSignature(body: Record<string, unknown>, apiKey: string): string {
  const content = Object.keys(body)
    .sort()
    .map((k) => (typeof body[k] === "object" ? JSON.stringify(body[k]) : String(body[k])))
    .join("");
  return createHash("sha256").update(`${content}${apiKey}`).digest("hex");
}

export function verifyZevent(body: unknown, header: string | undefined, apiKey: string): boolean {
  if (!header || !body || typeof body !== "object") return false;
  const a = Buffer.from(zeventSignature(body as Record<string, unknown>, apiKey), "utf8");
  const b = Buffer.from(header, "utf8");
  // compare BYTE lengths: timingSafeEqual throws on unequal lengths (e.g. multibyte header)
  return a.length === b.length && timingSafeEqual(a, b);
}
```

### 5.3 Handler `user.revoke.consent`

```ts
app.post("/webhooks/zalo-events", express.json(), async (req, res) => {
  if (!verifyZevent(req.body, req.header("x-zevent-signature"), process.env.ZALO_OPEN_API_KEY!)) {
    return res.status(401).json({ error: "invalid signature" });
  }
  const { event, appId, userId, timestamp } = req.body;
  if (appId !== process.env.ZALO_MINI_APP_ID) return res.status(400).end();
  if (event === "user.revoke.consent") {
    try {
      await jobs.enqueueOnce(`revoke:${appId}:${userId}:${timestamp}`, "erase-user-data", { userId });
    } catch {
      return res.status(500).end(); // Express 4 does not catch async errors; never let this crash the process
    }
  }
  res.status(200).json({ ok: true }); // ack fast; the job does the work with retries + alerting
});
```

Việc phải làm khi nhận `user.revoke.consent` [KHUYẾN NGHỊ — chi tiết pháp lý xem skill tuân thủ/pháp lý của kit]:
- Dừng xử lý dữ liệu dựa trên đồng ý; **xoá thật** (không chỉ gắn cờ) dữ liệu dựa trên đồng ý: hồ sơ, SĐT, vị trí, ảnh, kết quả eKYC, token thông báo, phiên.
- Dữ liệu buộc phải giữ theo luật (hoá đơn, chứng từ kế toán) → **khử nhận dạng**, cắt liên kết với `userId`; ghi lý do giữ.
- Phủ hết: DB chính, object storage, cache, hàng đợi, analytics, bên thứ ba; backup xoá theo chu kỳ luân chuyển (nêu rõ trong chính sách quyền riêng tư).
- Ghi audit log không chứa PII (`hash(userId)`, thời điểm, phạm vi đã xoá/giữ).
- Webhook idempotent; job có retry + cảnh báo khi thất bại.

## 6. Gửi thông báo — chọn kênh

[ZALO `intro/send-notification`, `openApis/notification/apis/send`] Mini App gửi tin cho khách qua **OA** hoặc **ZBS**. Ba hướng:

| Kênh | Định danh người nhận | Điều kiện | Gọi từ |
|---|---|---|---|
| **Tin UID** (OA OpenAPI) | UID theo OA = `idByOA` từ `getUserInfo()` | Mini App liên kết OA riêng của doanh nghiệp; user **đã quan tâm OA** (`followOA`); loại tin theo chính sách OA | Server, OA access token |
| **ZNS** (Zalo Notification Service / ZBS) | **Số điện thoại** | Tạo mẫu ZNS được duyệt; gửi qua ZNS API hoặc chiến dịch trên ZCA | Server |
| **Tin nhắn hành trình** (Journey Message) | `user_id` theo OA | Có `oaMessageToken` sinh từ tương tác có ý nghĩa (thanh toán) | Server — xem `journey-message.md` |
| OA chung của Zalo Mini App | ID theo Zalo App (`getUserInfo().id`) | Scope `apps.send.notification`; user cho phép qua `requestSendNotification()` (SDK ≥ 2.27.1) | Server — **API gửi không có trang tài liệu hiện hành** → [CHƯA XÁC MINH] |

API client liên quan [ZALO]: `followOA({ id })` (SDK ≥ 2.5.3) · `interactOA({ oaId })` (SDK ≥ 2.28.8, xin quyền OA gửi thông báo; từ chối → `-201`) · `requestSendNotification()` (SDK ≥ 2.27.1) · `showOAWidget` · `showFunctionButtonWidget` (SDK ≥ 2.39.0, sinh `interactToken`). Tất cả phải nêu rõ mục đích, nếu không bị từ chối duyệt (Điều khoản 5.3.3 bản 25/09/2026; docs API còn ghi số cũ "3.3.4").

OA access token (dùng cho Tin UID và Journey Message) [ZALO `OA/bat-dau/xac-thuc-va-uy-quyen-cho-ung-dung-new`]:
- Lấy/làm mới: `POST https://oauth.zaloapp.com/v4/oa/access_token`, header `secret_key: <Zalo App secret>`, form `app_id`, `grant_type=refresh_token`, `refresh_token`.
- Access token hiệu lực **25 giờ** (`expires_in: "90000"` giây); refresh token hiệu lực **3 tháng**, **dùng 1 lần** — mỗi lần refresh trả refresh token mới, phải lưu lại ngay (lưu nguyên tử, tránh hai worker refresh song song làm mất token). [ZALO + KHUYẾN NGHỊ]

Endpoint, rate limit, template của Tin UID/ZNS nằm ở bộ tài liệu OA/ZNS riêng, **không có trong `/docs/MA/`** — tra ở đó, đừng suy đoán.

## 7. Partner API — danh mục nhanh

[ZALO `openApis/partner/**`] (chỉ dùng được khi là đối tác giải pháp)

| Nhóm | API |
|---|---|
| Mini App | tạo (`createMiniApp`), danh sách, lấy thông tin (`getAppInfo`, cập nhật 03/09/2026), cập nhật loại hình (`updateAppCategory`), danh mục (`listCategories`) |
| Phiên bản | deploy, danh sách phiên bản, gửi yêu cầu xét duyệt, publish |
| Quyền | `getAppPermissions` / `requestAppPermission` — trạng thái `UNREGISTERED → WAITING_APPROVAL → APPROVED`, có `consentText` tuỳ chỉnh |
| API Domain | thêm/liệt kê/cập nhật domain gọi API (phải `https://`, không sub-path/query; `ACTIVE`/`INACTIVE`) — dùng để nền tảng theo dõi hiệu suất/lỗi |
| QR short link | `originUrl` phải bắt đầu `https://zalo.me/s/<miniAppId>` và chứa `utm_source=zalo-qr` |
| Checkout SDK | đặt `callbackUrl` / `sandboxCallbackUrl`; trả `PaymentSetting` gồm **`privateKey`** → phản hồi này là bí mật, không log |
| KYB | danh sách giấy tờ cần, upload file, nộp giấy tờ chủ sở hữu/kinh doanh, lấy giấy tờ đã nộp |
| Webhook | `versions.review.done`, `user.revoke.consent` |

## 8. Mã lỗi Open API

[ZALO `openApis/errorCode`]

| Mã | Ý nghĩa |
|---|---|
| `0` | Thành công |
| `-100` | Thiếu tham số bắt buộc |
| `-101` | Tham số không hợp lệ |
| `-102` | API Key không hợp lệ |
| `-103` | Quá nhiều request (rate limit) |
| `-104` | Cần xác thực |
| `-107` | Thất bại |
| `-108` | App ID không hợp lệ |
| `-109` | Hết quota |
| `-110` | User Id không hợp lệ |
| `-111` | App hiện không gửi được thông báo tới user này |
| `-112` | Scope không hợp lệ |
| `-113` | **IP không hợp lệ** (chưa khai báo IP Access) |
| `-114` | Mini App Id không hợp lệ |
| `-115` | Partner không hợp lệ |
| `-116` | Partner API Key không hợp lệ |
| `-117` | File upload vượt giới hạn dung lượng |

`-103`/`-109` → backoff có jitter, không retry dồn dập. [KHUYẾN NGHỊ]

## 9. Checklist

- [ ] IP server/gateway (kể cả NAT egress) đã khai báo trong IP Access.
- [ ] API Key / Partner API Key chỉ ở server, trong secret manager.
- [ ] Webhook HTTPS public, verify `x-zevent-signature` bằng so sánh hằng thời gian **trước** mọi xử lý; kiểm `appId`.
- [ ] Có xử lý `user.revoke.consent` (xoá/khử nhận dạng, audit, retry).
- [ ] Webhook idempotent, có kiểm `timestamp` chống replay.
- [ ] Stats: `startTime` đúng 0h UTC+7, khoảng ≤ 90 ngày.
- [ ] OA refresh token lưu nguyên tử sau mỗi lần refresh.
- [ ] Không log payload webhook thô (chứa `userId`) hay phản hồi chứa `privateKey`.
