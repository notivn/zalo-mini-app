# zmp-sdk — Catalog API (JS SDK phía client)

Mục đích: tra cứu nhanh mọi API trong `/docs/MA/api/`: import, chữ ký, giá trị trả về, phiên bản tối thiểu, quyền cần có, đồng bộ/bất đồng bộ, chạy được ở đâu, và các bẫy đã biết.

Nguồn (`https://docs.zaloplatforms.com/docs/MA/` + đường dẫn): `api/intro`, `api/events`, `api/errorCode`, `api/changelog` (trang rỗng, xem cuối file), toàn bộ 87 trang `api/**` trong sitemap, cộng 6 trang có link từ `api/intro` nhưng không có trong sitemap (`api/device/bio-authentication/*`, `api/advertising/*`); `intro/request-permission`; `intro/getting-started/frequently-solved-issues`. Type definitions `zmp-sdk@2.54.0` (`index.d.ts`, `apis/index.d.ts`, đọc trực tiếp từ gói npm).
Kiểm chứng: 2026-11-27. Docs ghi "Cập nhật lần cuối: 9/11/2026" cho phần lớn trang; nhóm LFS và `openDocument` là 22/12/2025, `openMediaPicker` là 08/12/2025.

Phạm vi: chỉ `zmp-sdk` phía client. Checkout SDK (`createOrder`, `purchase`, `checkTransaction`...), Open API, eKYC nằm ở skill/file khác. Quyền: [`permissions.md`](permissions.md). Mã lỗi: [`error-codes.md`](error-codes.md).

---

## 0. Quy ước

**Import** — [ZALO] mọi trang API hiện tại dùng `import { X } from "zmp-sdk"`; các ví dụ cũ hơn (events, LFS, camera, widgets) dùng `"zmp-sdk/apis"`. Kiểm tra trong type definitions 2.54.0: cả hai entry đều export **cùng tập API có tên**. Khác biệt:
- `zmp-sdk` (`index.d.ts`) export thêm **các type** (`UserInfo`, `AuthorizeType`, `GetSettingReturn`, `SystemInfo`...) và một `default` export (đối tượng gom API).
- `zmp-sdk/apis` (`apis/index.d.ts`) **không** export các type đó.
- ⇒ [KHUYẾN NGHỊ] Dùng `import { getUserInfo } from "zmp-sdk"` và `import type { UserInfo } from "zmp-sdk"`. Không trộn hai kiểu trong cùng dự án cho dễ grep.

**Ký hiệu cột "Quyền":**
- `Duyệt` — cần Zalo duyệt trước tại Mini App Center; thiếu ⇒ user thường gặp lỗi `-1403`, còn Developer/Admin **không** bị ([ZALO] `intro/getting-started/frequently-solved-issues`). Danh sách đầy đủ và mức độ chắc chắn: `permissions.md`.
- `Scope` — cần user đồng ý lúc chạy (popup của Zalo, `authorize()`).
- `OS` — cần quyền hệ điều hành.
- `—` — không cần quyền.

**Cột "Môi trường":** `Zalo` = type definitions gắn `@zaloOnly` ("Chỉ hoạt động khi chạy bên trong ứng dụng Zalo mobile") ⇒ không chạy trên trình duyệt/simulator, phải dùng Device mode hoặc bản Testing. `—` = types không gắn nhãn; **không có nghĩa là chắc chắn chạy trên browser** [CHƯA XÁC MINH — thử trên simulator trước khi dựa vào].

**Async/sync:** hầu hết API trả `Promise`. API đồng bộ được ghi rõ `sync`. Mọi API async còn nhận `success`/`fail` callback — [ZALO] `api/errorCode`: *"Khi sử dụng các callback này, API sẽ không trả về Promise nữa."* ⇒ chọn **một** kiểu, ưu tiên `async/await` + `try/catch`.

**Vị trí code:** ví dụ trong file này gọi `zmp-sdk` trực tiếp để minh hoạ API. Trong dự án, đặt các lời gọi này trong `src/services/zmp/` (component chỉ gọi wrapper) — luật 13 `AGENTS.md`; mẫu tách lớp: `permissions.md` §7.3.

**Lỗi:** API ném `AppError` (`code: number`, `message`, `api?`, `detail?`) — export từ cả hai entry. Bảng mã: `error-codes.md`.

---

## 1. Cần làm gì → dùng API nào

| Việc cần làm | API | Ghi chú nhanh |
|---|---|---|
| Định danh user (không hỏi gì) | `getUserID()` | ID theo Zalo App, không popup |
| Xác thực user ở backend | `getAccessToken()` → gửi backend | Backend gọi Graph API; không tin dữ liệu client |
| Lấy tên + avatar | `authorize({scopes:["scope.userInfo"]})` rồi `getUserInfo()` | hoặc `getUserInfo({ autoRequestPermission: true })` |
| Lấy số điện thoại | `getPhoneNumber()` → token → backend đổi | Duyệt + Scope; token dùng 1 lần, hết hạn 2 phút |
| Lấy vị trí | `getLocation()` → token → backend đổi | Duyệt + Scope; cùng cơ chế token |
| Kiểm tra user đã cấp gì | `getSetting()` | Gọi trước `authorize()` |
| Mở trang quản lý quyền | `openPermissionSetting()` | Khi user đã từ chối |
| Chọn ảnh/video/file | `openMediaPicker()` (khuyến nghị) / `chooseImage()` | `openMediaPicker` cần Duyệt |
| Chụp ảnh tùy biến trong trang | `createCameraContext()` | + `requestCameraPermission()` |
| Quét QR | `scanQRCode()` | Duyệt |
| Lưu ảnh/video vào máy | `saveImageToGallery()` / `saveVideoToGallery()` | Duyệt |
| Tải file / xem PDF | `downloadFile()` / `openDocument()` | iOS tối đa 100MB |
| Cache key-value nhỏ | `nativeStorage.setItem/getItem` | sync, chỉ string, 5MB, Duyệt |
| Lưu file bền trên máy | `LFSStorage.saveFile()` | Kiểm tra `isSupportLFS()` trước; 10MB/app |
| Đọc tham số deep link/trang | `getRouteParams()` | sync |
| Mở Mini App khác / web | `openMiniApp()` / `openWebview()` | `openWebview` dùng `config: {...}` |
| Chia sẻ | `openShareSheet({ type: "zmp_deep_link" })` | `type: "zmp"` ngừng hỗ trợ từ 2.53.4 |
| Quan tâm OA | `showOAWidget()` (widget) / `followOA()` | |
| Xin gửi thông báo OA | `interactOA()` / `requestSendNotification()` | |
| Đổi header/status bar | `configAppView()` | gom cả title, màu, ẩn bar |
| Tự đóng splash | `closeLoading()` + `selfControlLoading: true` | Quên gọi ⇒ kẹt splash |
| Nghe app vào nền/trở lại | `events.on(EventName.AppPaused / AppResumed)` | |
| Feature-detect | build: `zmp-sdk` cài đặt ≥ `@minimumVersion`; runtime: bắt `-1404` → fallback/`requestUpdateZalo()`; LFS: `isSupportLFS()` | **Không** dựa vào `getSystemInfo().apiVersion` (hằng số phiên bản gói SDK trong bundle) |
| Zalo quá cũ (`-1404`) | `requestUpdateZalo()` | |

---

## 2. User / Danh tính

| API | Chữ ký (types 2.54.0) | Trả về | Min SDK | Quyền | Môi trường |
|---|---|---|---|---|---|
| `authorize` | `authorize(args?: { scopes?: Scope[] })` | `Promise<Partial<Record<Scope, boolean>>>` | 2.34.0; Android 23.12.02 (724); iOS 23.12.02 (573) | Scope | Zalo |
| `getSetting` | `getSetting()` | `Promise<{ authSetting: Partial<Record<Scope \| "scope.camera" \| "scope.micro", boolean>> }>` | 2.31.0 | — | Zalo |
| `getUserID` | `getUserID()` | `Promise<string>` | 2.32.2 | — | Zalo |
| `getUserInfo` | `getUserInfo(args?: { avatarType?: "small"\|"normal"\|"large"; autoRequestPermission?: boolean })` | `Promise<{ userInfo: UserInfo }>` | không ghi | Scope (`scope.userInfo`) cho tên/avatar | — |
| `getAccessToken` | `getAccessToken()` | `Promise<string>` | không ghi (hành vi đổi ở 2.35.0) | — | — (nhưng FSI: cần môi trường Zalo thật) |
| `getPhoneNumber` | `getPhoneNumber()` | `Promise<{ token?: string }>` | 2.13.0 | **Duyệt** + Scope | Zalo |

### `authorize` [ZALO] `api/user/authorization/authorize`
- Scope theo docs: `scope.userInfo` (→ `getUserInfo`), `scope.userLocation` (→ `getLocation`), `scope.userPhonenumber` (→ `getPhoneNumber`). Types còn chấp nhận `scope.userFriends` — **không có trong docs**, đừng dùng.
- `scopes` **không bắt buộc**: không truyền ⇒ mặc định xin `scope.userInfo`.
- *"hỗ trợ xin tối đa 3 quyền (đã bao gồm quyền Thông tin user)"*.
- Kết quả: object key là **tên scope đầy đủ** (`data["scope.userLocation"]`), đúng như ví dụ và types. Bảng "Scopes" trong trang ghi key `userInfo/userLocation/userPhonenumber` — **sai so với types**, theo types.
- Từ chối ⇒ ném lỗi `-201`. Quyết định *"được ghi nhận và đồng bộ cho những lần sử dụng sau này"*.

```ts
import { authorize, getSetting } from "zmp-sdk";

const { authSetting } = await getSetting();
if (!authSetting["scope.userLocation"]) {
  const res = await authorize({ scopes: ["scope.userLocation"] }); // throws AppError(-201) if denied
  if (!res["scope.userLocation"]) { /* degrade */ }
}
```
Luồng đầy đủ (giải thích → xin → xử lý từ chối): `permissions.md` §7 (bảng scope: §5).

### `getUserID` [ZALO]
ID duy nhất cho mỗi user **trên mỗi Zalo App ID**; các Mini App cùng Zalo App dùng chung. *"API này sẽ không cần yêu cầu người dùng xác nhận"*.

### `getUserInfo` [ZALO] `api/user/user-information/getUserInfo`
- `UserInfo`: `id` (luôn có), `name`, `avatar` (cần user đồng ý), `idByOA?` (2.23.3), `followedOA?` (2.23.3), `isSensitive?` (2.28.0).
- `idByOA` có giá trị khi **một trong hai**: (1) Mini App đã được xác thực bởi Official Account; (2) Zalo App liên kết với OA **và** user đã follow OA đó.
- `isSensitive: true` ⇒ user thuộc nhóm cần xử lý dữ liệu đặc biệt theo pháp luật (người đã chết/mất tích, không biết chữ, khuyết tật, trẻ em...).
- Tên + avatar cần user cho phép: truyền `autoRequestPermission: true` hoặc gọi `authorize` trước. Bị từ chối ⇒ lỗi `-1401`.
- `avatarType` mặc định: ảnh nhỏ nhất.
- Docs viện dẫn Nghị định 13/2023/NĐ-CP — **đã hết hiệu lực từ 01/01/2026**. [LUẬT] Thay bằng Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 + Nghị định 356/2025/NĐ-CP (hiệu lực 01/01/2026); nghĩa vụ xin đồng ý vẫn còn. Phần pháp lý chi tiết thuộc file/skill khác.

```ts
import { getUserInfo, AppError } from "zmp-sdk";

try {
  const { userInfo } = await getUserInfo({ autoRequestPermission: true, avatarType: "normal" });
} catch (e) {
  if (e instanceof AppError && e.code === -1401) {
    // user declined name/avatar → continue with getUserID()
  }
}
```

### `getAccessToken` [ZALO]
- *"Từ phiên bản SDK 2.35.0, ứng dụng mặc định có quyền truy xuất access tokens mà không cần người dùng xác nhận đồng ý. Thông qua access tokens này, ứng dụng chỉ có thể xuất ID người sử dụng."* Muốn tên/avatar qua token ⇒ xin `scope.userInfo` trước.
- *"Với các Zalo App có nhiều hơn 1 Mini App, hệ thống vẫn yêu cầu người dùng xác nhận khi truy xuất access tokens cho từng Mini App."*
- Dùng làm `access_token` khi backend đổi token phone/location. [ZALO] FSI: trên browser/simulator flow này không có dữ liệu thật — dùng Device mode.
- [KHUYẾN NGHỊ] Chỉ gửi qua HTTPS lên backend của bạn; không log, không lưu ở client.

### `getPhoneNumber` [ZALO] `api/user/user-information/getPhoneNumber`
- Trả `{ token }`. *"Mỗi token được cung cấp chỉ có thể truy xuất thông tin được 1 lần với thời gian hết hạn sau 2 phút."* Field `number` trong types đã `@deprecated` — **số điện thoại không bao giờ có ở client**.
- Gọi API sẽ tự hiện popup xin quyền.
- Backend đổi token:
  ```
  GET https://graph.zalo.me/v2.0/me/info
  headers: access_token: <getAccessToken()>, code: <token>, secret_key: <Zalo App secret>
  → { "data": { "number": "849123456789" }, "error": 0, "message": "Success" }
  ```
- Lỗi đổi token phía server: `114`–`119` (xem `error-codes.md`). `119` = token đã dùng ⇒ client phải lấy token mới.
- Chính sách 3.3.4: chỉ xin khi user bắt đầu tính năng cần SĐT; nếu bắt buộc để dùng app thì phải có UI Onboarding giải thích. *"chúng tôi sẽ từ chối xét duyệt cho những Mini App có luồng xin cấp quyền chưa rõ ràng"*.

---

## 3. Basic

| API | Chữ ký | Trả về | Min SDK | Quyền | Môi trường |
|---|---|---|---|---|---|
| `getAppInfo` | `getAppInfo()` | `Promise<{ name, description, version, appUrl, qrCodeUrl: string; logoUrl?, cateID?, appId?, zaloAppId?: string }>` | không ghi | — | — |
| `getSystemInfo` | `getSystemInfo()` **sync** | `SystemInfo` | 2.4.0 | — | — |
| `getDeviceIdAsync` | `getDeviceIdAsync()` | `Promise<string>` | 2.20.0 | — | — |
| `getContextAsync` | `getContextAsync()` | `Promise<{ type?: "USER_CHAT"\|"GROUP_CHAT"\|""; id?: string } \| null>` | 2.22.0; Android 22.06.02 | — | — |

- `getSystemInfo` → `version` (phiên bản Mini App), `apiVersion` (ZMP SDK — mã nguồn `apis/common/apis/general/getSystemInfo.js` trả **hằng số `version` trong `package.json` của gói `zmp-sdk` đã đóng gói**, nên luôn bằng phiên bản bạn cài, không phải khả năng của app Zalo ⇒ không dùng để feature-detect), `zaloVersion` (mã phiên bản app Zalo; docs không có bảng ánh xạ phiên bản Zalo → API, đừng tự suy), `platform` (`"android"|"iOS"|"wp"|"unknown"|""`), `language`, `zaloLanguage`, `zaloTheme` (hai field cuối: SDK 2.17.3, Zalo iOS 22.03.01.r2 / Android 21.09.01 — theo types).
- `getDeviceIdAsync` [ZALO]: ID đã hash; nhiều tài khoản trên **cùng thiết bị** cùng Mini App (hoặc cùng Zalo App ID) cho **cùng giá trị**; lỗi ⇒ `"unknown"`. ⇒ không dùng làm định danh user.
- `getContextAsync` [ZALO]: chỉ có ý nghĩa khi mở từ **Menu mở rộng trong cửa sổ chat**; ngữ cảnh không hợp lệ/Zalo cũ ⇒ rỗng. Types trả `ContextInfo | null` ⇒ luôn kiểm tra null.
- Types còn có `getDeviceId()`/`getContext()` (bản sync cũ, không có trang docs) — dùng bản `Async`.

---

## 4. Routing / điều hướng

| API | Chữ ký | Trả về | Min SDK | Môi trường |
|---|---|---|---|---|
| `getRouteParams` | `getRouteParams()` **sync** | `Record<string, string>` | 2.11.0 | — |
| `openMiniApp` | `openMiniApp({ appId: string; path?: string; params?: Record<string,string> })` | `Promise<void>` | 2.7.0 | Zalo |
| `openWebview` | `openWebview({ url: string; config?: { style?: "bottomSheet"\|"normal"; leftButton?: "back"\|"none" } })` | `Promise<void>` | 2.11.0 | Zalo |
| `sendDataToPreviousMiniApp` | `sendDataToPreviousMiniApp({ data: any })` | `Promise<void>` | 2.13.0 | Zalo |
| `closeApp` | `closeApp()` | `Promise<void>` (types) | không ghi | Zalo |

- `getRouteParams`: giá trị luôn là **string** ⇒ tự parse số/boolean.
- `openWebview`: **`style`/`leftButton` nằm trong `config`** (types + ví dụ docs). Bảng tham số của trang liệt kê phẳng — sai so với types. Mặc định `style: "bottomSheet"`, `leftButton: "back"` (chỉ áp dụng cho bottomSheet). Biết webview đóng: `events.on(EventName.WebviewClosed, cb)` (2.30.0).
- `sendDataToPreviousMiniApp` [ZALO]: app trước nghe `EventName.OnDataCallback`; gọi nhiều lần ⇒ chỉ dữ liệu cuối được gửi; app trước nhận **sau khi app hiện tại đóng hoàn toàn**.
- `closeApp`: docs gọi không `await`; types trả Promise ⇒ `await` được.

```ts
import { openWebview, events, EventName } from "zmp-sdk";

events.once(EventName.WebviewClosed, () => refreshOrderStatus());
await openWebview({ url: "https://example.com/terms", config: { style: "normal" } });
```

---

## 5. Events [ZALO] `api/events` (min SDK 2.13.0)

```ts
import { events, EventName } from "zmp-sdk";
events.on(EventName.AppPaused, onPause);   // also: once, off(name, fn), removeAllListeners(name)
events.off(EventName.AppPaused, onPause);  // always clean up in useEffect return
```

| `EventName.` | Khi nào | Dữ liệu |
|---|---|---|
| `AppPaused` | foreground → background | — |
| `AppResumed` | background → foreground | — |
| `NetworkChanged` | đổi mạng | `{ state }` (theo ví dụ docs) |
| `OnDataCallback` | nhận data từ `sendDataToPreviousMiniApp` | `data` |
| `OpenApp` | app đang chạy nền được mở lại bằng link/QR... (2.16.0; iOS 22.02.01; Android 22.03.02) | `{ path }` |
| `WebviewClosed` | webview mở từ mini app bị đóng (2.30.0) | — |

- *"Từ phiên bản API 2.25.2, `EventName` được thêm làm alias của `Events`"*; `Events` vẫn export.
- Types còn khai báo `AppClose`, `PaymentCallback`, `PaymentResult`, `PaymentDone`, `PaymentClose`, `DownloadProgress` — nhóm Payment thuộc Checkout SDK; các event còn lại không có docs.
- `onConfirmToExit` / `offConfirmToExit`: `api/intro` ghi **"Ngừng hỗ trợ"** — không dùng.
- `onNetworkStatusChange(cb)` (trang riêng, không ghi min SDK): `cb({ isConnected: boolean, networkType })`.

---

## 6. Storage

### 6.1 `nativeStorage` — **sync**, chỉ string [ZALO] `api/native-storage/*` (min 2.43.0)

| Hàm | Chữ ký | Trả về |
|---|---|---|
| `nativeStorage.setItem` | `(key: string, value: string)` | `void` |
| `nativeStorage.getItem` | `(key: string)` | `string` (docs: `null` nếu không có key; types khai báo `string`) |
| `nativeStorage.removeItem` | `(key: string)` | `void` |
| `nativeStorage.clear` | `()` | `void` |
| `nativeStorage.getStorageInfo` | `()` | `{ currentSize: number; limitSize: number }` (KB) |

- Quyền: **Duyệt** ("Sử dụng native storage" — `intro/request-permission`; FSI cũng liệt kê "Nhóm API Native Storage").
- *"Dữ liệu cũ nhất sẽ bị xoá nếu bộ nhớ đạt giới hạn (5MB)."* ⇒ không dùng cho dữ liệu không được phép mất.
- Types `@behavior`: ở môi trường phát triển fallback về `localStorage`; trong Zalo lưu trong bộ nhớ app Zalo.
- Docs: *"Đảm bảo luôn sử dụng `try/catch` khi parse JSON để tránh lỗi có thể dẫn đến crash app."*

```ts
import { nativeStorage } from "zmp-sdk";

function readJSON<T>(key: string): T | null {
  try {
    const raw = nativeStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null; // missing key, invalid JSON, or -1403 for non-approved apps
  }
}
```

### 6.2 `setStorage` / `getStorage` / `removeStorage` / `clearStorage` / `getStorageInfo` — **DEPRECATED**
Types 2.54.0 gắn `@deprecated Use nativeStorage.* instead`; không còn trang docs. Không dùng cho code mới.

### 6.3 LFS — `LFSStorage` [ZALO] `api/lfs/*` (min SDK 2.51.0; Android 25.11.02; iOS 25.12.02; Zalo)

| Hàm | Chữ ký | Trả về |
|---|---|---|
| `LFSStorage.isSupportLFS` | `()` | `Promise<{ support: boolean }>` |
| `LFSStorage.saveFile` | `({ filePath: string; onProgress?: (p:number)=>void })` | `Promise<{ savedPath: string }>` |
| `LFSStorage.getFileInfo` | `({ filePath: string; digestAlgorithm: "md5"\|"sha1" })` — docs: mặc định `md5`, nhưng **type 2.54.0 bắt buộc truyền** (TS2345 nếu thiếu) | `Promise<{ size: number; digest: string; type: string }>` |
| `LFSStorage.getSavedFileList` | `({})` | `Promise<{ list: { filePath; size; createTime; type }[] }>` |
| `LFSStorage.removeSavedFile` | `({ filePath: string })` | `Promise<void>` |

- Import: `import { LFSStorage } from "zmp-sdk"` (docs dùng `"zmp-sdk/apis"`, cả hai hợp lệ).
- **Cache file** (sinh ra bởi `openMediaPicker`...): tạm, *"sẽ được xóa khi app khởi động lại"*. Đường dẫn Android `https://miniprogram/MPStorage/LFS/caches/...`, iOS `miniappres://miniprogram/MPStorage/LFS/caches/...`.
- **Data file** (từ `saveFile`): bền, **tối đa 10MB/app**, vượt ⇒ `-300`; app tự dọn bằng `removeSavedFile`. Đường dẫn `.../LFS/data/...`.
- `saveFile` nhận URL mạng (chỉ `https`) hoặc file cache. Lỗi: `-300`, `-301`, `-302` (http hoặc không tồn tại), `-303`, `-304`, `-305`.
- `digest` tính dựa trên size + tên file (không phải nội dung) theo docs.

---

## 7. UI

| API | Chữ ký | Min SDK | Môi trường |
|---|---|---|---|
| `showToast` | `showToast({ message: string })` | 2.5.3 | — |
| `closeLoading` | `closeLoading()` | 2.17.0 | Zalo |
| `hideKeyboard` | `hideKeyboard()` | 2.5.3 | Zalo |
| `configAppView` | xem dưới | 2.25.0; Android/iOS 23.02.01.r2 | Zalo |
| `setNavigationBarTitle` | `({ title: string })` | không ghi | Zalo |
| `setNavigationBarColor` | `({ color: string; textColor?: "black"\|"white"; statusBarColor?: string })` | không ghi | Zalo |
| `setNavigationBarLeftButton` | `({ type: "none"\|"back"\|"home"\|"both" })` | không ghi | Zalo |

Tất cả trả `Promise<void>`.

- `closeLoading` [ZALO]: chỉ có tác dụng khi `app-config.json` có `selfControlLoading: true`. *"Nếu thiết lập `selfControlLoading: true` mà API này không được gọi, Mini App sẽ stuck ở màn hình Splash Loading."* Splash cũng đóng trễ hơn bình thường ⇒ chỉ dùng khi cần.
- `configAppView` — **mọi field đều optional** (types; docs Required = No):
  `headerColor?: string` (hex), `headerTextColor?: "white"|"black"`, `statusBarType?: "normal"|"hidden"|"transparent"` (mặc định normal), `hideAndroidBottomNavigationBar?: boolean`, `hideIOSSafeAreaBottom?: boolean`, `actionBar?: { hide?: boolean; title?: string; leftButton?: "back"|"none"; textAlign?: "left"|"center" }`.
- `setNavigationBarColor`: `color` rỗng ⇒ ẩn thanh điều hướng; iOS chỉ đổi được màu icon action bar.
- `setNavigationBarLeftButton`: docs ghi `type` không bắt buộc (mặc định `"back"`), types ghi bắt buộc ⇒ luôn truyền.

```ts
import { configAppView } from "zmp-sdk";
// full-screen layout
await configAppView({
  hideAndroidBottomNavigationBar: true,
  hideIOSSafeAreaBottom: true,
  statusBarType: "transparent",
  actionBar: { hide: true },
});
```

---

## 8. Location

| API | Chữ ký | Trả về | Min SDK | Quyền | Môi trường |
|---|---|---|---|---|---|
| `getLocation` | `getLocation()` | `Promise<{ token?: string }>` | trang không ghi; types: field `token` từ SDK 2.29.0 / Zalo 23.02.01 | **Duyệt** + Scope (`scope.userLocation`) | Zalo |

- Cơ chế giống `getPhoneNumber`: token dùng 1 lần, hết hạn 2 phút; backend gọi **cùng endpoint** `GET https://graph.zalo.me/v2.0/me/info` với `access_token`, `code`, `secret_key` → `{ data: { provider, latitude, longitude, timestamp }, error: 0 }` (các giá trị là string).
- Field `latitude/longitude/timestamp/provider` trong types đã `@deprecated` — không đọc toạ độ ở client.
- Types `@behavior`: *"Ở môi trường phát triển, API này sẽ luôn thành công và trả về token rỗng (`""`)."* ⇒ kiểm tra `token` rỗng trước khi gửi backend.
- Chính sách 3.3.4 áp dụng như `getPhoneNumber`.

---

## 9. Media

### 9.1 File/ảnh

| API | Chữ ký | Trả về | Min SDK | Quyền | Môi trường |
|---|---|---|---|---|---|
| `openMediaPicker` | xem dưới | `Promise<{ data: string[] \| string }>` | 2.18.11; type `zcamera*` cần Android 2.23.2 (docs) / SDK 2.23.2 (types) | **Duyệt** | Zalo |
| `chooseImage` | `({ sourceType?: ("album"\|"camera")[]; cameraType?: "back"\|"front"; count: number })` — `count` **bắt buộc theo type** (zod default nhưng type dùng output) | `Promise<{ filePaths: string[]; tempFiles: { path; size }[] }>` | 2.23.4 | — | — |
| `saveImageToGallery` | `({ imageUrl?: string; imageBase64Data?: string; onProgress?: (p)=>void })` | `Promise<void>` | 2.16.0 | **Duyệt** (bảng quyền) | Zalo |
| `saveVideoToGallery` | `({ videoUrl?: string; videoBase64Data?: string; onProgress? })` | `Promise<void>` | 2.44.0 | Duyệt (theo types `@requirePermission`) | Zalo |
| `downloadFile` | `({ url?: string; fileBase64Data?: string; onProgress? })` | `Promise<void>` | 2.44.0 | Duyệt (theo types `@requirePermission`) | Zalo |
| `openDocument` | `({ url: string; title?: string; share: boolean; download: boolean; edit: boolean })` — docs: mặc định `false`, nhưng **type 2.54.0 bắt buộc truyền cả 3** (TS2345 nếu thiếu) | `Promise<void>` | 2.48.0 (docs) / 2.47.0 (types); Android 25.09.01 (842); iOS 25.06.02 (666) | — | Zalo |

**`openMediaPicker`** [ZALO] `api/media/file/openMediaPicker`:
- `type` (bắt buộc): `"photo" | "video" | "file" | "zcamera" | "zcamera_photo" | "zcamera_video" | "zcamera_scan"`.
- `serverUploadUrl?: string`, `maxItemSize?: number` (byte), `maxSelectItem?: number` (mặc định 1), `silentRequest?: boolean`, `editView?: { enable?: boolean; aspectRatio?: string }` (**object**, không phải boolean), `compressLevel?: number` (0–3; docs: mặc định 0 = không nén; áp dụng cho `photo`/`zcamera_photo`). **Mâu thuẫn:** JSDoc 2.54.0 vừa ghi `[compressLevel=0]` vừa ghi *"Nếu không truyền, SDK sẽ mặc định trả về ảnh nén ở mức trung bình (compressLevel=2)"* (từ 2.51.0) ⇒ luôn truyền `compressLevel` tường minh.
- Môi trường **có LFS**: không truyền `serverUploadUrl` ⇒ trả mảng đường dẫn **cache tạm** (mất khi app khởi động lại; muốn giữ ⇒ `LFSStorage.saveFile`).
- Môi trường **không có LFS**: *"cần upload media lên server qua tham số serverUploadUrl"*. Server nhận `POST multipart/form-data`, field `file`, trả JSON có `error: 0` khi thành công. Khi có `serverUploadUrl`, `data` là **toàn bộ body server dạng string** ⇒ `JSON.parse(data)`.
- Lỗi: `-2003` user huỷ, `-2004` không chọn/không upload được.

```ts
import { openMediaPicker, LFSStorage, AppError } from "zmp-sdk";

async function pickPhoto(uploadUrl: string): Promise<string[]> {
  const { support } = await LFSStorage.isSupportLFS().catch(() => ({ support: false }));
  try {
    if (support) {
      const { data } = await openMediaPicker({ type: "photo", compressLevel: 2, maxSelectItem: 3 });
      return Array.isArray(data) ? data : [data]; // temporary cache paths
    }
    const { data } = await openMediaPicker({ type: "photo", compressLevel: 2, serverUploadUrl: uploadUrl });
    const body = JSON.parse(data as string) as { error: number; data?: { urls: string[] } };
    return body.error === 0 ? body.data?.urls ?? [] : [];
  } catch (e) {
    if (e instanceof AppError && e.code === -2003) return []; // user cancelled
    throw e;
  }
}
```

- `downloadFile` / `saveVideoToGallery`: iOS tối đa **100MB**, Android không quy định. `downloadFile` chỉ `https://`; định dạng: pdf, doc(x), odt, xls(x), ppt(x), txt, rtf, csv; jpg, jpeg, png, gif, bmp; mp4, avi, mkv, mov, wmv. `*Base64Data` tối đa 7.000.000 ký tự; truyền cả URL và base64 ⇒ SDK ưu tiên base64. Lỗi `-700`…`-703`, `-306`.
- `openDocument`: chỉ PDF; nhận URL hoặc đường dẫn LFS; `edit` chỉ iOS; `share` chỉ chuyển tiếp trên Android khi đủ điều kiện. [ZALO] FSI: hành vi mở/tải PDF qua `openWebview` khác nhau giữa Android/iOS; khuyến nghị render bằng `react-pdf@5.x` và hạn chế thiết kế flow tải file.
- `openDocument` / `chooseImage` / `LFSStorage.getFileInfo` / `openProfilePicker`: các tham số có giá trị mặc định ở docs nhưng type 2.54.0 khai báo bằng kiểu *output* của zod ⇒ TypeScript **bắt buộc** truyền (`share/download/edit`, `count`, `digestAlgorithm`, `maxProfile`). Truyền giá trị mặc định tường minh, vd. `openDocument({ url, share: false, download: false, edit: false })`.
- `chooseImage`: [KHUYẾN NGHỊ] với code mới ưu tiên `openMediaPicker` (nén, nhiều loại media, LFS); `chooseImage` không nằm trong danh sách cần duyệt nhưng docs không nói rõ.

### 9.2 Camera trong trang — `createCameraContext` [ZALO] `api/media/camera/*` (min 2.39.0)

```ts
createCameraContext(args: { videoElement: HTMLVideoElement; mediaConstraints?: MediaConstraints; canvasElement?: HTMLCanvasElement }): ZMACamera // sync
```
`MediaConstraints`: `width`, `height`, `facingMode` (`FacingMode.FRONT = "user"`, `FacingMode.BACK = "environment"`), `deviceId`, `video`, `audio`, `mirrored`. Mặc định docs: 1024×768, FRONT, mirrored false, audio false, video true.

| Method của `ZMACamera` | Kiểu (types) | Ghi chú |
|---|---|---|
| `start()` | `Promise` | phải `await` |
| `stop()` | `void` | giải phóng camera/micro |
| `pause(StreamType)` / `resume(StreamType)` | `Promise<void>` | `StreamType.VIDEO` / `AUDIO` |
| `isUsing()` | `boolean` | |
| `updateMediaConstraints(c)` | `Promise<void>` | |
| `takePhoto(c?: PhotoConstraint)` | `PhotoFrame \| null` (**sync**) | `null` khi chưa stream |
| `flip()` | `Promise<void>` | |
| `setMirror(boolean)` | `void` | |
| `getCameraList()` | `MediaDevice[]` | *"chỉ trả danh sách đầy đủ sau khi đã gọi start"* |
| `getSelectedDeviceId()` | `string` | |
| `setDeviceId(id)` | `Promise<void>` | |
| `on(CameraEvents.X, cb)` / `off(CameraEvents.X)` | `void` | `off` xoá **mọi** handler của event |

- `PhotoConstraint`: `width`, `height`, `format` (`PhotoFormat.JPEG` mặc định / `PNG` / `WEBP`), `quality` (`PhotoQuality.NORMAL` mặc định / `HIGH` / `LOW`), `mirrored`, `useVideoSourceSize`, `minScreenshotWidth`, `minScreenshotHeight` (khuyến nghị — giữ tỉ lệ). `PhotoFrame = { data: string /* data URL */, width, height }`.
- `CameraEvents`: `OnFrameCallback` (frame realtime), `OnStartCallback`, `OnStopCallback`.
- [ZALO] Các hàm đổi trạng thái (`start, pause, resume, updateMediaConstraints, setDeviceId, flip`) trả Promise ⇒ *"cần sử dụng await... để đảm bảo không xung đột trạng thái"*. App xuống nền ⇒ stream tự dừng; quay lại phải `start()` lại.
- Quyền: `getSetting` có `scope.camera` / `scope.micro` ánh xạ tới `createCameraContext`, nhưng `authorize` **không** nhận hai scope này. Xin quyền camera bằng `requestCameraPermission()`. Dòng "Camera" trong bảng quyền cần **Duyệt** (xem `permissions.md`).

```tsx
import { useEffect, useRef } from "react";
import { createCameraContext, requestCameraPermission, events, EventName, FacingMode, PhotoFormat, PhotoQuality, type ZMACamera } from "zmp-sdk";

export function CameraView({ onShot }: { onShot: (dataUrl: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const camRef = useRef<ZMACamera | null>(null);

  useEffect(() => {
    let disposed = false;
    const resume = () => { void camRef.current?.start(); }; // stream stops in background
    (async () => {
      const { userAllow } = await requestCameraPermission();
      if (!userAllow || disposed || !videoRef.current) return; // show "enable camera in Settings" UI
      camRef.current = createCameraContext({
        videoElement: videoRef.current,
        mediaConstraints: { facingMode: FacingMode.BACK, audio: false, video: true },
      });
      await camRef.current.start();
      events.on(EventName.AppResumed, resume);
    })();
    return () => {
      disposed = true;
      events.off(EventName.AppResumed, resume);
      camRef.current?.stop();
    };
  }, []);

  const shoot = () => {
    const frame = camRef.current?.takePhoto({ format: PhotoFormat.JPEG, quality: PhotoQuality.NORMAL, minScreenshotHeight: 1000 });
    if (frame) onShot(frame.data);
  };

  return (<><video ref={videoRef} playsInline muted /><button onClick={shoot}>Chụp</button></>);
}
```

### 9.3 Quyền camera

| API | Chữ ký | Trả về | Min SDK | Ghi chú |
|---|---|---|---|---|
| `requestCameraPermission` | `()` | `Promise<{ userAllow: boolean; message: string }>` | 2.8.0 | **iOS**: *"chỉ cấp quyền lần đầu khi cài app Zalo. Nếu user không cấp quyền... lần gọi sau cũng KHÔNG hiển thị lại"* ⇒ hướng dẫn vào Cài đặt thiết bị |
| `checkZaloCameraPermission` | `()` | `Promise<{ userAllow: boolean }>` | 2.31.0 | Zalo cũ ⇒ lỗi chưa hỗ trợ (`-1404`) |

---

## 10. Device

| API | Chữ ký | Trả về | Min SDK | Quyền | Môi trường |
|---|---|---|---|---|---|
| `getNetworkType` | `()` | `Promise<{ networkType: "none"\|"wifi"\|"cellular"\|"unknown" }>` | không ghi | **Duyệt** ("Lấy thông tin network device") | — |
| `onNetworkStatusChange` | `(cb: (d: { isConnected: boolean; networkType }) => void)` | `void` | không ghi | [CHƯA XÁC MINH] có cùng quyền với `getNetworkType` không | — |
| `openPhone` | `({ phoneNumber: string })` | `Promise<void>` | 2.5.3 | — | Zalo |
| `openSMS` | `({ phoneNumber: string; content: string })` (cả hai bắt buộc) | `Promise<void>` | 2.5.3 | — | Zalo |
| `scanQRCode` | `()` | `Promise<{ content: string }>` | 2.5.3 | **Duyệt** | — |
| `keepScreen` | `({ keepScreenOn: boolean })` | `Promise<void>` | 2.5.3 | **Duyệt** | Zalo |
| `vibrate` | `({ type?: "oneShot"; milliseconds?: number })` | `Promise<void>` | 2.9.8 | **Duyệt** | Zalo |

- `keepScreen`: tự trả về mặc định khi thoát app; nhớ tắt (`false`) khi rời màn hình.
- `vibrate`: mặc định 500ms; `milliseconds` chỉ có tác dụng trên Android.
- `unknown` network: kiểu mạng không xác định (Android).

### Sinh trắc học (trang có link từ `api/intro`, không có trong sitemap)
| API | Chữ ký | Trả về | Min SDK |
|---|---|---|---|
| `checkStateBioAuthentication` | `()` | `Promise<{ bioState: string }>` | 2.5.3 |
| `openBioAuthentication` | `({ secretData: string; ui?: { title?; subTitle?; negativeButtonText? }; requireFingerprint?: boolean })` | `Promise<OpenBioAuthenticationReturns>` | 2.5.3 |
- [ZALO] chỉ hỗ trợ OS chuẩn (không root/jailbreak). `bioState` đổi khi thêm vân tay/FaceID... ⇒ dùng để phát hiện thay đổi; `fail` ⇒ thiết bị không hỗ trợ.
- `secretData`: khoá dùng một lần; docs gợi ý `hash(accessToken + eventTime)`. `requireFingerprint` chỉ Android.
- Mã lỗi `100, 101, 102, 103, 107, 108`: `error-codes.md`.
- [CHƯA XÁC MINH] Trang hiện tại không còn nói về đăng ký đối tác/webhook; nếu cần luồng xác minh phía server hãy hỏi Zalo Mini App team.

---

## 11. Permission

| API | Chữ ký | Min SDK | Môi trường |
|---|---|---|---|
| `openPermissionSetting` | `()` → `Promise<void>` | 2.27.0 (docs) / 2.27.1 (types) | Zalo |
| `requestSendNotification` | `()` → `Promise<void>` | 2.27.1 | Zalo |

- `openPermissionSetting`: mở cửa sổ "Quản lý quyền" của Mini App, user cấp thêm/thu hồi tại đây.
- `requestSendNotification`: xin user cho phép nhận thông báo qua **OA Mini App** (popup của Zalo).

---

## 12. Zalo / Social / OA

| API | Chữ ký | Trả về | Min SDK | Môi trường |
|---|---|---|---|---|
| `openProfile` | `({ type: "user"\|"oa"\|"aliasOA"; id: string })` | `Promise<void>` | 2.5.3 | Zalo |
| `openProfilePicker` | `({ maxProfile: number /*1–10; docs: không bắt buộc, mặc định 1 — nhưng type bắt buộc khi truyền object*/ })` | `Promise<{ users: { id; profile: { name; avatar }; code: number; message }[] }>` (docs: `code` `0`/`-1`; JSDoc type: `0`/`1` ⇒ chỉ tin `code === 0`) | 2.16.1 | Zalo |
| `openChat` | `({ type: "user"\|"oa"; id: string; message?: string })` | `Promise<void>` | 2.5.3 (`message` từ 2.20.0 theo types) | Zalo |
| `followOA` | `({ id: string })` | `Promise<void>` | 2.5.3 | Zalo |
| `unfollowOA` | `({ id: string })` | `Promise<void>` | 2.5.3 | Zalo |
| `interactOA` | `({ oaId: string })` | `Promise<void>` | 2.28.8 | Zalo |
| `viewOAQr` | `({ id: string; displayName?: string })` | `Promise<void>` | 2.5.3 | Zalo |
| `openShareSheet` | xem dưới | `Promise<{ status; shareType; numberOfUser }>` (type: số; docs: chuỗi — xem dưới) | 2.5.3 | Zalo |
| `openPostFeed` | xem dưới | `Promise<{ status; shareType; numberOfUser }>` | 2.5.3 | Zalo |
| `createShortcut` | `({ params?: Record<string,string> })` | `Promise<any>` | 2.16.1 (types: 2.5.3 chỉ Android; 2.16.1 cả hai; **`params` từ 2.16.3**) | Zalo |
| `requestUpdateZalo` | `()` | `Promise<void>` | 2.19.3 | Zalo |
| `minimizeApp` | `()` | `Promise<void>` | 2.26.1 | Zalo |
| `favoriteApp` | `()` | `Promise<void>` | 2.27.1 | Zalo |
| `addRating` | `()` | `Promise<void>` | 2.28.0 | Zalo |

- `openProfile`: với `oa`/`aliasOA`, user **chưa quan tâm** ⇒ mở profile OA; **đã quan tâm** ⇒ mở cửa sổ chat.
- `openChat`: `message` chỉ điền sẵn, user quyết định gửi hay không.
- `followOA` / `interactOA`: hiện popup; từ chối ⇒ `-201`. Docs áp chính sách 3.3.4 (giải thích mục đích rõ ràng, nếu không sẽ bị từ chối xét duyệt). `interactOA` *"sẽ chỉ hiển thị thông báo khi cần yêu cầu quyền từ người dùng"*. Types có thêm `followOA({ showDialogConfirm })` — không có trong docs.
- `createShortcut` cần **Duyệt**; *"params khác nhau sẽ tạo shortcut khác nhau"*; giao diện tạo khác nhau Android/iOS.
- `addRating`: *"Chỉ có thể hiển thị cửa sổ đánh giá 1 lần/tuần đối với mỗi người dùng. Quá giới hạn trên sẽ trả về lỗi."* (mã lỗi cụ thể không ghi).
- `minimizeApp`: thu nhỏ vào floating icon, giữ state.

**`openShareSheet({ type, data })`** [ZALO] `api/zalo/openShareSheet`:

| `type` | `data` |
|---|---|
| `text` | `{ text*: string; description?: string; autoParseLink?: boolean /*mặc định false*/ }` |
| `image` | `{ imageUrl?: string; imageUrls?: string[] /*tối đa 10*/ }` |
| `link` | `{ link*: string; chatOnly?: boolean /*mặc định false*/ }` |
| `oa` | `{ id*: string }` |
| `gif` | `{ gifUrl*: string; imageUrl?; width?; height? }` |
| `video` | `{ videoThumb*: string; videoUrl*: string; width?; height? }` |
| `zmp_deep_link` (2.25.7) | `{ title*: string /*≤100*/; thumbnail*: string; description?: string /*≤400*/; path?: string /*mặc định trang hiện tại*/ }` |
| `zmp` | **Ngừng hỗ trợ từ SDK 2.53.4** (docs) — chuyển sang `zmp_deep_link`. JSDoc 2.54.0: SDK tự chuyển `zmp` sang `zmp_deep_link` — vẫn nên đổi trong code |

Kết quả: `status` `0` huỷ / `1` đăng nhật ký / `2` gửi qua chat; `shareType` `0` công khai / `1` chỉ mình tôi / `2` danh sách bạn (`numberOfUser`). **Mâu thuẫn kiểu:** docs khai báo string literal (`'0' | '1' | '2'`), type 2.54.0 khai báo **số** (`0 | 1 | 2`) — viết `res.status === "1"` sẽ lỗi TS2367. [KHUYẾN NGHỊ] so sánh bằng `String(res.status) === "1"` để đúng cả hai trường hợp runtime.

**`openPostFeed({ type, data })`**: `image` → `{ imageUrl?; imageUrls? }`; `link` → `{ link*; title? (≤100); thumb?; description? (≤400) }`; `profile` → `{ id* /*OA id; type để optional*/ }`. `status` `0` huỷ / `1` đăng thành công (cùng mâu thuẫn số/chuỗi như `openShareSheet` ⇒ so sánh qua `String()`).

---

## 13. Widgets

| API | Chữ ký | Min SDK | Môi trường |
|---|---|---|---|
| `showOAWidget` | `({ id: string; guidingText?: string; color?: string; onStatusChange?: (followed: boolean) => void })` → `Promise<void>` | 2.38.0 | — |
| `showFunctionButtonWidget` | xem dưới → `Promise<void>` | 2.39.0 | Zalo |

- Cả hai render vào phần tử `<div id="...">` phải **tồn tại trong DOM** trước khi gọi ⇒ gọi trong `useEffect`.
- `showOAWidget`: bấm "Quan tâm" là follow ngay, không bottom sheet xin quyền. Thông tin OA lấy từ **OA đã xác thực Mini App**.
- `showFunctionButtonWidget`: `id*`, `type*: "ORDER"` (giá trị duy nhất), `text*`, `fontSize?` (≥14px, mặc định "16px"), `color?`, `textColor?`, `borderRadius?` ("48px"), `disabled?`, `onDataReceived?(interactToken, type, context: { callAction(name, data) })`, `onError?(AppError)`.
  - **`interactToken` có giá trị trong 1 giờ** ⇒ gửi backend ngay.
  - Từ **2.52.2**: nhiều widget trên cùng trang, mỗi widget một `id` riêng.
  - **Mâu thuẫn `text`:** trang docs: *"Các giá trị sẽ trả về interactToken: Thanh toán, Xác nhận và thanh toán, Đặt xe, Đặt hàng, Đăng ký gói"*; JSDoc trong types 2.54.0 liệt kê 13 giá trị cho phép (Thanh toán, Đặt món, Đặt xe, Đặt hàng, Mua vé, Booking, Đặt chỗ, Tạo đơn hàng, Đặt trước, Mua hàng, Đặt lịch, Tra cứu, Kiểm tra); schema runtime chỉ kiểm `string`. [KHUYẾN NGHỊ] dùng giá trị có ở **cả hai** danh sách (`Thanh toán`, `Đặt xe`, `Đặt hàng`) nếu cần nhận token.
- Types còn có `showCustomOAWidget` — không có trang docs.

---

## 14. Quảng cáo (trang có link từ `api/intro`, không có trong sitemap) — min SDK 2.37.0

[ZALO] *"Tính năng đang trong giai đoạn thử nghiệm và chỉ được mở cho một số đối tác nhất định."*

| API | Chữ ký |
|---|---|
| `setupAd()` | gọi **lúc khởi tạo**, trước `root.render()` |
| `loadAd({ ids: string \| string[]; config?: AdConfig })` | mặc định hiển thị ngay sau khi tải (`display: true`) |
| `displayAd({ id: string })` | dùng khi `loadAd` với `display: false` |
| `refreshAd({ id?: string })` | xoá quảng cáo ở phiên hiện tại |

- Slot: `ZMA_Masthead` 480×270, `ZMA_Middle` 300×250, `ZMA_Fullscreen`, `ZMA_Reward` (toàn màn hình), `ZMA_Bottom` (tuỳ chỉnh); hiển thị tại phần tử có `id` trùng tên slot.
- `AdConfig`: `zoneId*` (Adtima cấp), `size*: [w, h]`, `type?` (`masthead|reward|fullscreen`), `attrs?`, `singleRequest?`, `plugins?` (`["swiper"]`), `display?`, `onLoad?`, `onShow?`, `onClose?` (trả reward token cho `ZMA_Reward`), `rewardConfig?: { displayType?: "inline"|"popup"; screenMode?: "portrait"|"landscape" }`.
- Reward token xác minh **ở backend**: `GET https://h5.zalo.me/openapi/ads/verify-token?token=...&appId=<Mini App ID>` → `{ "msg": "Success", "err": 0, "data": { "result": true } }`.

---

## 15. API có trong types nhưng không có trang docs — không dùng

`login`, `getVersion`, `getDeviceId`, `getContext`, `getEntrySource` (2.48.1, `{ srcOpen }`), `getDeviceInfo`, `getShareableLink`, `openOutApp`, `openGroupList`, `connectWifi`, `scanNFC`, `checkNFC`, `startBeaconDiscovery`/`stopBeaconDiscovery`/`getBeacons`, `sendMessage`, `addCard`, `addVoucher` (deprecated), `getAuthCode`, `getZPIToken`, `getIDToken`, `setAccessToken`, `setStatusBar`, `setAndroidBottomNavigationBar`, `setIOSBottomSafeArea` (dùng `configAppView`), `showCustomOAWidget`, `isAllowedInteractWithOA`, `onKeepScreen`/`offKeepScreen`, `onCallbackData`, `trackingManager`, `CheckoutKit`. [KHUYẾN NGHỊ] Không có hợp đồng công khai ⇒ có thể bị đổi/gỡ, và có thể không qua xét duyệt.

---

## 16. Bảng ngưỡng phiên bản SDK

2.4.0 `getSystemInfo` · 2.5.3 `showToast`, `hideKeyboard`, `scanQRCode`, `openPhone`, `openSMS`, `keepScreen`, `openProfile`, `openChat`, `followOA`, `unfollowOA`, `viewOAQr`, `openShareSheet`, `openPostFeed`, bio-auth · 2.7.0 `openMiniApp` · 2.8.0 `requestCameraPermission` · 2.9.8 `vibrate` · 2.11.0 `openWebview`, `getRouteParams` · 2.13.0 `getPhoneNumber`, `sendDataToPreviousMiniApp`, `events` · 2.16.0 `saveImageToGallery`, event `OpenApp` · 2.16.1 `openProfilePicker`, `createShortcut` (iOS+Android) · 2.16.3 `createShortcut.params` · 2.17.0 `closeLoading` · 2.18.11 `openMediaPicker` · 2.19.3 `requestUpdateZalo` · 2.20.0 `getDeviceIdAsync`, `openChat.message` · 2.21.0 trang `errorCode` · 2.22.0 `getContextAsync` · 2.23.2 `openMediaPicker` type `zcamera*` · 2.23.3 `idByOA`, `followedOA` · 2.23.4 `chooseImage` · 2.25.0 `configAppView` · 2.25.2 alias `EventName` · 2.25.7 share `zmp_deep_link` · 2.26.1 `minimizeApp` · 2.27.0/2.27.1 `openPermissionSetting` · 2.27.1 `requestSendNotification`, `favoriteApp` · 2.28.0 `addRating`, `isSensitive` · 2.28.8 `interactOA` · 2.29.0 `getLocation().token` · 2.30.0 event `WebviewClosed` · 2.31.0 `getSetting`, `checkZaloCameraPermission` · 2.32.2 `getUserID` · 2.34.0 `authorize` · 2.35.0 `getAccessToken` không cần đồng ý · 2.37.0 quảng cáo · 2.38.0 `showOAWidget` · 2.39.0 `createCameraContext`, `showFunctionButtonWidget` · 2.43.0 `nativeStorage.*` · 2.44.0 `downloadFile`, `saveVideoToGallery` · 2.47.0/2.48.0 `openDocument` · 2.51.0 `LFSStorage.*` · 2.52.2 nhiều Function Button/trang · 2.53.4 share `type: "zmp"` ngừng hỗ trợ.

Không ghi min SDK trên trang: `getAppInfo`, `getUserInfo`, `getAccessToken`, `getNetworkType`, `onNetworkStatusChange`, `getLocation`, `closeApp`, `setNavigationBar*`.

**Changelog:** `api/changelog` hiện chỉ có tiêu đề (không có nội dung) — Không có trong tài liệu. Kiểm tra thay đổi bằng `npm view zmp-sdk time` và so sánh `index.d.ts` giữa hai phiên bản. Mốc phát hành npm gần nhất: 2.53.4 (04/11/2026), 2.54.0 (17/11/2026).
