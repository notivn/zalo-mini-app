# Entry point, deep link & điều hướng giữa Mini App

Mục đích: liệt kê mọi đường người dùng vào Mini App, định dạng deep link, cách đọc tham số, mở/nhận dữ liệu giữa Mini App, chia sẻ, QR, shortcut, OA menu — và hệ quả cho kiến trúc.

Nguồn:
- `/docs/MA/intro/intro/entry-point-access`, `/intro/intro/terminology`, `/intro/best-practices/interact-with-zalo-app`, `/intro/best-practices/widget-follow-oa` (9/11/2026)
- `/docs/MA/api/routing/getRouteParams`, `/openMiniApp`, `/openWebview`, `/sendDataToPreviousMiniApp`, `/closeApp` (9/11/2026)
- `/docs/MA/api/basics/getContextAsync`, `/getAppInfo`, `/docs/MA/api/zalo/createShortcut`, `/openShareSheet`, `/minimizeApp`, `/docs/MA/api/events` (9/11/2026)
- `/docs/MA/devtools/ext/start` (thiết lập `Path`)
- `zmp-sdk@2.54.0` `index.d.ts` (`getEntrySource`, `getShareableLink`, `openWebview` args)

Kiểm chứng: 2026-11-27

Ví dụ dưới đây gọi `zmp-sdk` trực tiếp để minh hoạ; trong dự án đặt chúng trong `src/services/zmp/` (luật 13 `AGENTS.md`).

---

## 1. Các điểm truy cập

`[ZALO]` `/docs/MA/intro/intro/entry-point-access` (docs: danh sách "đang được liên tục mở rộng"):

| # | Entry point | Kỹ thuật liên quan |
|---|---|---|
| 1 | **QR code** — quét bằng camera hoặc QR Scanner của Zalo; QR gửi trong chat thì bấm mở trực tiếp | `getAppInfo()` → `qrCodeUrl` |
| 2 | **Shortcut màn hình chính** — mở thẳng, không cần vào Zalo | `createShortcut({ params })` (SDK 2.16.1 cả iOS/Android; `params` từ 2.16.3 theo type; quyền "Shortcut" cần Zalo duyệt) |
| 3 | **Từ Mini App khác** | `openMiniApp({ appId, path, params })` |
| 4 | **Tin nhắn chia sẻ** cho bạn bè/nhóm | `openShareSheet({ type: "zmp_deep_link" })` |
| 5 | **Menu tuỳ chỉnh của Official Account** trong cửa sổ chat OA | cấu hình ở phía OA |
| 6 | **Zalo Mini App Store** (danh mục, xếp hạng) | phải ở bản Live, không bị tắt tìm kiếm |
| 7 | **Tìm kiếm** trên thanh tìm kiếm chung của Zalo | như trên |
| 8 | **Deep link từ ngoài Zalo** | `https://zalo.me/s/{appId}/?variable=value` |
| 9 | **Menu mở rộng trong cửa sổ chat** (ngữ cảnh người dùng/nhóm) | `getContextAsync()` (SDK 2.22.0, Android 22.06.02) |

`[ZALO]` Mini App bị **tắt tìm kiếm/ẩn khỏi Store** nếu dùng form đăng nhập username/password truyền thống (chỉ chấp nhận cho Mini App nội bộ, truy cập qua Deeplink/QR/Shortcut) — `/docs/MA/intro/getting-started/frequently-solved-issues`.

## 2. Deep link

```
https://zalo.me/s/{miniAppId}/?variable=value
```
- `[ZALO]` `miniAppId` = Mini App ID; `variable` = tham số tuỳ ý truyền khi mở app. Từ ngoài Zalo, bấm link → mở thẳng Mini App trong Zalo.
- `[ZALO]` Thêm `zDebug=true` để bật công cụ debug kể cả bản Live: `https://zalo.me/s/<miniAppId>/?zDebug=true`.
- Đường dẫn trang con (`https://zalo.me/s/{id}/<path>`) — `[CHƯA XÁC MINH]`: docs chỉ ví dụ `/?variable=value`. Để link tới một trang cụ thể, dùng cơ chế có tài liệu: `openMiniApp({ path })`, `openShareSheet({ type: "zmp_deep_link", data: { path } })`. Kiểm tra bằng thiết lập `Path` của Extension hoặc thử trên thiết bị.
- `getAppInfo()` trả `appUrl` (link chia sẻ) và `qrCodeUrl` (link QR) của chính Mini App.

## 3. Đọc tham số

```ts
import { getRouteParams } from "zmp-sdk";

// Synchronous, SDK 2.11.0. Returns Record<string, string> for the current page.
const { id, utm_source } = getRouteParams();
```
- `[ZALO]` Kiểu trả về `Record<string, string>` → mọi giá trị là **chuỗi**; tự parse số/boolean và kiểm tra hợp lệ.
- Kết hợp với router: tham số đường dẫn (`/product/:id`) đọc bằng `useParams()` của react-router; tham số query từ deep link/shortcut/`openMiniApp` đọc bằng `getRouteParams()`.
- `[CHƯA XÁC MINH]` `getEntrySource()` — có trong `zmp-sdk@2.54.0` `.d.ts` (JSDoc: "Lấy thông tin nguồn mở app", min 2.48.1, chỉ chạy trong Zalo, trả `{ srcOpen: string } | null`), **chưa có trang docs**; giá trị `srcOpen` chưa được mô tả. Chỉ dùng cho analytics, có fallback.

## 4. Ngữ cảnh chat

```ts
import { getContextAsync } from "zmp-sdk";

const ctx = await getContextAsync();          // SDK 2.22.0, Android 22.06.02
if (ctx && ctx.type) {
  const { id, type } = ctx;                    // type: "USER_CHAT" | "GROUP_CHAT"
}
```
- `[ZALO]` Chỉ có giá trị khi Mini App được mở từ **Menu mở rộng trong cửa sổ chat**; ngữ cảnh không hợp lệ hoặc Zalo không hỗ trợ → rỗng. Docs chỉ ghi phiên bản Android → coi iOS là không đảm bảo.

## 5. Điều hướng giữa các Mini App

```ts
import { openMiniApp, sendDataToPreviousMiniApp, closeApp, events, EventName } from "zmp-sdk";

// App A: listen first, then open App B (openMiniApp: SDK 2.7.0)
events.on(EventName.OnDataCallback, (data) => { /* result from App B */ });
await openMiniApp({ appId: "<APP_B_ID>", path: "/checkout", params: { orderId: "123" } });

// App B: send result back (SDK 2.13.0), then close
await sendDataToPreviousMiniApp({ data: { status: "done", orderId: "123" } });
await closeApp();
```
- `[ZALO]` `openMiniApp` tham số: `appId` (bắt buộc), `path?`, `params?: Record<string, string>`.
- `[ZALO]` Gọi `sendDataToPreviousMiniApp` nhiều lần → chỉ dữ liệu **cuối cùng** được gửi; App A nhận **sau khi App B đóng hoàn toàn**.
- `[KHUYẾN NGHỊ]` Không coi callback là nguồn sự thật cho giao dịch: luôn đối soát với server (người dùng có thể thoát giữa chừng).

## 6. Mở trang web ngoài

```ts
import { openWebview, events, EventName } from "zmp-sdk";

events.on(EventName.WebviewClosed, () => { /* refresh after external flow (SDK 2.30.0) */ });
await openWebview({ url: "https://example.com", config: { style: "normal" } }); // SDK 2.11.0
```
- **Mâu thuẫn docs**: bảng tham số trang `openWebview` liệt kê `style`, `leftButton` ở cấp ngoài; ví dụ cùng trang và kiểu `.d.ts` 2.54.0 đặt chúng trong `config: { style?: "bottomSheet" | "normal"; leftButton?: "back" | "none" }`. → Theo `.d.ts` (dùng `config`). Mặc định `style: "bottomSheet"`; `leftButton` chỉ áp dụng cho `bottomSheet`.
- `[ZALO]` Kiểm duyệt: không điều hướng ra link bên thứ ba khi chưa được Zalo chấp thuận (`/docs/MA/intro/public-mini-program`, `/intro/censorship-overview`).

## 7. Chia sẻ

```ts
import { openShareSheet } from "zmp-sdk";

const res = await openShareSheet({
  type: "zmp_deep_link",            // SDK 2.25.7+; type "zmp" stopped working from SDK 2.53.4
  data: {
    title: "Tiêu đề",                // required, max 100 chars
    description: "Mô tả",            // optional, max 400 chars
    thumbnail: "https://cdn.example.com/thumb.jpg", // required
    path: "/product/123",            // optional, defaults to the current path
  },
});
// res.status: 0 cancelled | 1 posted to timeline | 2 sent via chat
// docs type it as a string, zmp-sdk 2.54.0 types it as a number -> compare with String(res.status) === "2"
```
- `[ZALO]` Các `type` khác: `text`, `image` (`imageUrls` tối đa 10), `link`, `oa`, `gif`, `video`.
- `getShareableLink({ title, description, thumbnail?, path? }) → Promise<string>` có trong `.d.ts` 2.54.0 (type bắt buộc `description`) nhưng **không có trang docs** — `[CHƯA XÁC MINH]`.

## 8. Shortcut & QR

```ts
import { createShortcut } from "zmp-sdk";
await createShortcut({ params: { utm_source: "shortcut" } }); // SDK 2.16.1; `params` needs SDK 2.16.3 (types)
```
- `[ZALO]` `params` khác nhau tạo shortcut khác nhau (Android). Quyền "Shortcut" cần **Zalo duyệt**; chưa duyệt → lỗi với người dùng thường (xem `permissions.md`).
- QR của app: `getAppInfo()` → `qrCodeUrl`; hoặc tải ở trang quản lý Mini App.

## 9. Mở lại từ nền & vòng đời

```ts
import { events, EventName } from "zmp-sdk";

events.on(EventName.OpenApp, (data) => navigateTo(data.path)); // SDK 2.16.0 · iOS 22.02.01 · Android 22.03.02
events.on(EventName.AppPaused, pauseWork);    // foreground -> background
events.on(EventName.AppResumed, resumeWork);  // background -> foreground
```
- `[ZALO]` `OpenApp`: app đang chạy nền (chưa tắt hẳn) được mở lại bằng link/QR… → nhận `path` của entry point mới. Không xử lý → người dùng bấm link mới nhưng vẫn thấy màn hình cũ.
- `[ZALO]` `minimizeApp()` (SDK 2.26.1) thu app thành floating icon, quay lại không tải lại từ đầu.
- `[ZALO]` `EventName` là alias của `Events` từ API 2.25.2; `Events` vẫn được export. Dọn listener bằng `events.off(name, cb)` / `events.removeAllListeners(name)`.

## 10. Hệ quả thiết kế (bắt buộc cân nhắc)

- `[KHUYẾN NGHỊ]` (suy ra từ danh sách entry point) Người dùng có thể vào **thẳng bất kỳ trang nào** với tham số bất kỳ → mỗi trang tự nạp dữ liệu nó cần; không giả định đã qua trang chủ, đã đăng nhập, hay store đã có dữ liệu.
- Tham số thiếu/sai → hiện trạng thái "không tìm thấy" + nút về trang chủ, không màn hình trắng.
- Luôn có đường quay về trang chủ khi vào thẳng trang sâu (nút `back` của Zalo **không hiện ở trang đầu tiên** — `/docs/MA/devtools/app-config`).
- Ghi nhận nguồn (UTM) ngay lần mở đầu bằng `getRouteParams()`; gắn `utm_*` vào `createShortcut`/`openMiniApp`/link chia sẻ.
- Không xin quyền ngay khi mở app chỉ vì có thể vào từ deep link; xin đúng ngữ cảnh (xem `permissions.md`).

## 11. Ma trận test trước phát hành

| Kịch bản | Kỳ vọng |
|---|---|
| Mở từ Store / tìm kiếm | Vào trang chủ, không lỗi |
| Deep link tới trang chi tiết, chưa đăng nhập | Nội dung công khai hoặc yêu cầu đăng nhập rõ ràng |
| Deep link thiếu/sai tham số | Trạng thái "không tìm thấy", có nút về trang chủ |
| Mở từ shortcut | `getRouteParams()` đọc đúng `params` của shortcut |
| Mở từ link chia sẻ `zmp_deep_link` có `path` | Đúng trang |
| Mở từ menu mở rộng chat nhóm (Android) | `getContextAsync()` trả `GROUP_CHAT` + id |
| App đang chạy nền, mở bằng link khác | `OpenApp` điều hướng tới `path` mới |
| Mở Mini App khác rồi quay lại | Nhận `OnDataCallback`, state không vỡ |
| Tài khoản Zalo thường (không phải Admin/Developer) — **chỉ làm được trên bản Live, ngay sau publish** | Mọi API cần quyền vẫn chạy (đã được duyệt), không có `-1403` |
