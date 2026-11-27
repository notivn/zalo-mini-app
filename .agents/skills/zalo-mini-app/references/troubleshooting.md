# Xử lý sự cố thường gặp (triệu chứng → nguyên nhân → cách sửa)

Mục đích: tra nhanh mọi lỗi trong trang "Các lỗi kỹ thuật thường gặp" của Zalo cùng vài lỗi liên quan từ các trang devtools/convert-web-app.

Nguồn:
- `/docs/MA/intro/getting-started/frequently-solved-issues` (cập nhật 9/11/2026) — nguồn chính
- `/docs/MA/intro/getting-started/convert-web-app-to-mini-app`, `/docs/MA/devtools/cli/start`, `/devtools/ext/start`, `/docs/MA/api/user-interface/interative/closeLoading`, `/docs/MA/api/errorCode` (9/11/2026)
- `zmp-vite-plugin@1.1.6` (mã nguồn), `zmp-cli-core@1.1.8` (`config.js`)

Kiểm chứng: 2026-11-27. Lưu ý: trang nguồn có 2 đoạn code bị trống khi render (dòng `import` ảnh và đoạn cấu hình target ES2015); phần tương ứng dưới đây ghi rõ là `[KHUYẾN NGHỊ]`.

---

## Mục lục nhanh

| Triệu chứng | Mục |
|---|---|
| `Network Error`, fetch/axios thất bại chỉ trên Zalo | §1 |
| `Response to preflight request doesn't pass access control check` | §1.2 |
| `Access-Control-Allow-Origin cannot contain more than one origin` | §1.3 |
| `Minified React error #...` | §2 |
| Ảnh không hiển thị trên Zalo | §3 |
| Gọi API Zalo server-server từ client lỗi | §4 |
| API gọi "thành công" nhưng không có dữ liệu khi dev | §5 |
| Lỗi trên bản Live, không biết nguyên nhân | §6 |
| Chỉ người dùng thường bị lỗi (Admin/Dev thì không) | §7 |
| "Trang này không tìm thấy hoặc không hợp lệ…" | §8 |
| "Ứng dụng đang trong giai đoạn phát triển, vui lòng thử lại sau!" | §9 |
| Không tìm thấy Mini App trên Store / tìm kiếm | §10 |
| Không copy/paste được trong Extension (macOS) | §11 |
| `Cannot find module '@vitejs/plugin-react-refresh'` | §12 |
| `You have reached your 30-day deployment limit` | §13 |
| `The file size is too large.` | §14 |
| CI/CD: `Permission denied. Please login again.` | §15 |
| `Transforming async generator functions … ("es2015") is not supported yet` | §16 |
| Không xem/tải được PDF | §17 |
| Import `zmp-sdk` lỗi trong Cocos Creator | §18 |
| Tailwind không cập nhật style ở Device mode | §19 |
| `adb is not recognized` / `command not found: adb` | §20 |
| Trang trắng / không tải được trang khi điều hướng, asset 404 | §21 |
| Kẹt ở màn hình Splash Loading | §22 |
| Dữ liệu `localStorage`/cookie biến mất | §23 |

---

## 1. Network Error

`[ZALO]` Nguyên nhân có thể: **CORS** (phổ biến nhất); gọi API không có `https://`; domain API **hết hạn SSL**; custom header không nằm trong `Access-Control-Allow-Headers`; lỗi mạng thiết bị/server.

Dấu hiệu CORS: gọi được bằng Postman/cURL/localhost nhưng thất bại trên Mini App. `[ZALO]` CORS là cơ chế bảo mật của trình duyệt và **phải sửa ở server**, không sửa ở Mini App.

### 1.1 Thiếu header
- Sửa: server trả `Access-Control-Allow-Origin: https://h5.zdn.vn` (origin của Mini App).

### 1.2 Preflight
- Triệu chứng: `Response to preflight request doesn't pass access control check`.
- Nguyên nhân: đã cấu hình CORS cho request chính (GET/POST/PUT/DELETE) nhưng **không** cho `OPTIONS`.
- Sửa: trả cùng header CORS cho method `OPTIONS`. `[KHUYẾN NGHỊ]` Khi gửi `Authorization` hoặc `Content-Type: application/json`, trình duyệt luôn preflight → server cần `Access-Control-Allow-Headers: Authorization, Content-Type` và `Access-Control-Allow-Methods` tương ứng.

### 1.3 Nhiều origin
- Triệu chứng: `Access-Control-Allow-Origin cannot contain more than one origin`.
- Nguyên nhân: trả nhiều origin cách nhau dấu phẩy, vd. `https://h5.zdn.vn,http://localhost:3000`.
- Sửa: đọc `Origin` của request, so với danh sách cho phép, **trả đúng một giá trị**:

```ts
// Express example (server side)
import cors from "cors";

const ALLOWED = new Set(["https://h5.zdn.vn", "http://localhost:3000"]); // drop localhost in production
app.use(
  cors({
    origin: (origin, cb) => cb(null, origin && ALLOWED.has(origin) ? origin : false),
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
); // the cors middleware also answers OPTIONS preflight
```
Docs mẫu tối giản: `app.use(cors({ origin: "https://h5.zdn.vn" }))`.

### 1.4 Không HTTPS / IP / SSL hết hạn
- `[ZALO]` Mini App chạy trong **Secure Context** → `fetch("http://my-server.com/api")` và `fetch("https://118.63.103.143:443")` đều **không hợp lệ**; chỉ `https://<domain>` với SSL còn hạn.

## 2. `Minified React error #<mã>`
- Nguyên nhân: lỗi code React (hooks sai quy tắc, setState trong render, render component không hợp lệ…); bản build lược thông điệp.
- Sửa: mở link trong thông báo lỗi để đọc nội dung đầy đủ; tái hiện bằng bản dev.

## 3. Ảnh không hiển thị
- Nguyên nhân: tham chiếu ảnh bằng chuỗi đường dẫn (`<img src="/coffee.jpg" />`, `../public/coffee.jpg`) — chạy ở localhost nhưng **không** trên Zalo.
- Sửa: `import` ảnh để Vite đóng gói:
```tsx
import coffee from "@/static/coffee.jpg"; // [KHUYẾN NGHỊ] docs page omits this import line
<img src={coffee} />;
```

## 4. Gọi API server-server từ Mini App
- `[ZALO]` Nhóm API cần **private key / app secret**: đổi token → SĐT/vị trí, gửi thông báo, **toàn bộ OpenAPI**, một số API Checkout SDK (`getOrderStatus`, `updateOrderStatus`).
- Gọi từ client = **lỗ hổng bảo mật** và còn bị chặn bởi CORS/IP.
- Sửa duy nhất: chuyển logic sang server của bạn.

## 5. API "thành công" nhưng không có dữ liệu khi phát triển
- Nguyên nhân: Studio/Extension/CLI trên browser/simulator chỉ hiển thị giao diện; các luồng như `getAccessToken`, `createOrder` cần môi trường Zalo thật.
- Sửa: dùng **Device mode** (`zmp start -D` hoặc Extension → Device).

## 6. Lỗi trên bản Live không rõ nguyên nhân
- Cách 1: thêm `zDebug=true` vào deeplink: `https://zalo.me/s/<MINI_APP_ID>/?zDebug=true` → icon Debug (Console, Network, Elements).
- Cách 2: Android + cáp USB + Chrome remote debugging (Profiling, Breakpoints).

## 7. Chỉ người dùng ngoài tập Developer/Admin bị lỗi
- `[ZALO]` Nguyên nhân: dùng API cần xin quyền mà chưa được cấp cho Mini App ID: `getPhoneNumber`, `getLocation`, `openMediaPicker`, `requestCameraPermission`, `keepScreen`, **nhóm Native Storage** (danh sách trên trang này; danh sách đầy đủ ở `permissions.md`). Admin/Developer luôn dùng được để tích hợp → che giấu lỗi.
- Sửa: xin quyền ở Bước 1 khi gửi xét duyệt phiên bản hoặc **Quản lý > Quản lý quyền** (khai báo cùng bản Testing gửi duyệt); kiểm tra lại bằng tài khoản Zalo thường trên bản Live ngay sau publish — bản Dev/Testing chỉ mở được bằng Developer/Admin (§8). Mã lỗi thường thấy: `-1403` (xem `error-codes.md`).

## 8. "Trang này không tìm thấy hoặc không hợp lệ. Xin lỗi vì sự bất tiện này."
- Nguyên nhân: mở bản **Development/Testing** bằng tài khoản không phải Developer/Admin.
- Sửa: đăng nhập tài khoản trong tập Developer/Admin, hoặc dùng bản Live.

## 9. "Ứng dụng đang trong giai đoạn phát triển, vui lòng thử lại sau!"
- Nguyên nhân: mở link **Live** của Mini App chưa có bản Live.
- Sửa: publish một phiên bản đã duyệt, hoặc mở bản Development/Testing bằng QR/link sau deploy (tài khoản Admin/Developer).

## 10. Không thấy Mini App trên Store / thanh tìm kiếm
- Nguyên nhân: vận hành **tắt tìm kiếm**, ví dụ khi app dùng form đăng nhập username/password truyền thống (theo mục 6.4 chính sách kiểm duyệt, chỉ cho Mini App nội bộ truy cập qua Deeplink/QR/Shortcut), hoặc thoả thuận lên bản nhưng không công khai.
- Sửa: đổi luồng đăng nhập/khắc phục tồn đọng → submit phiên bản mới, ghi rõ trong mô tả yêu cầu mở lại tìm kiếm và hiển thị công khai.

## 11. Không cut/copy/paste được trong Extension
- Nguyên nhân: iframe trong VS Code Extension trên macOS.
- Workaround: bôi đen → menu **Edit > Copy** (tương tự Cut/Paste).

## 12. `Cannot find module '@vitejs/plugin-react-refresh'`
- Nguyên nhân: đã thay plugin cũ bằng `@vitejs/plugin-react` nhưng chưa sửa `vite.config`.
- Sửa: `import react from "@vitejs/plugin-react";` và `plugins: [react(), ...]` thay cho `reactRefresh()`.

## 13. `You have reached your 30-day deployment limit. Please try again later.`
- Nguyên nhân: hết quota deploy — **300 lần/tháng** (Development), **60 lần/tháng** (Testing).
- Sửa: chờ quota; `[KHUYẾN NGHỊ]` dev hằng ngày bằng `zmp start` / Device mode (không tốn quota), hạn chế CI auto-deploy mỗi commit.

## 14. `The file size is too large.`
- Nguyên nhân: vượt **10MB/phiên bản** hoặc **3MB/file**.
- Sửa: ảnh/video đưa lên server/CDN của bạn; script nặng → **code splitting** (`import()` động, `React.lazy`). `[KHUYẾN NGHỊ]` kiểm tra kích thước `www/` sau `vite build`; loại bỏ thư viện nặng, sourcemap không cần thiết.
- Lưu ý: mã `-2004` trong bảng mã lỗi SDK là "Unable to pick media" (`/docs/MA/api/errorCode`), **không** phải lỗi kích thước deploy.

## 15. Lỗi CI/CD: `Error: Permission denied. Please login again. (Tips: Run 'zmp login')`
Kiểm tra:
- `ZALO_APP_SECRET` và `ZALO_REFRESH_TOKEN` phải thuộc đúng `ZALO_APP_ID` (hay sai khi có nhiều Zalo App và không chọn đúng app trước khi bấm "Lấy Access Token" trong API Explorer).
- Không nhầm `MINI_APP_ID` với `ZALO_APP_ID` (hai ID khác nhau).
- Biến môi trường `ZMP_TOKEN` trên runner ghi đè `ZMP_TOKEN` trong `.env` → không đặt biến đó.
- Test cục bộ: `npx zmp-developer-token login <ZALO_APP_ID> <ZALO_APP_SECRET> <ZALO_REFRESH_TOKEN>` và `NEW_ACCESS_TOKEN=<TOKEN> npx zmp-developer-token deploy <MINI_APP_ID>`. Mẫu workflow: `project-setup.md` §17.

## 16. Lỗi ES2015
- Triệu chứng: `Transforming async generator functions to the configured target environment ("es2015") is not supported yet` / `Transforming for-await loops …`.
- Nguyên nhân: thư viện dùng cú pháp mới hơn ES2015 — target đóng gói mặc định của Zalo Mini App (`zmp-vite-plugin` đặt `build.target: "es2015"` nếu bạn không đặt).
- Sửa (docs): (a) nâng target trong `vite.config` — giảm tương thích máy cũ; (b) thay thư viện (vd. `fetch` thay `axios`, ZaUI thay `@mui/material`).
```ts
// [KHUYẾN NGHỊ] docs snippet is missing; zmp-vite-plugin keeps any target you set explicitly
// Merge into your existing vite.config.mts (keep root, base, resolve.alias... from the template)
export default () => defineConfig({
  plugins: [zaloMiniApp(), react()],
  build: { target: "es2018" }, // lowest target that supports async generators / for-await
});
```

## 17. Xem/tải PDF
- `[ZALO]` `openWebview` mở link PDF cho kết quả khác nhau theo nền tảng và header `Content-Disposition`:

| `Content-Disposition` | Android | iOS |
|---|---|---|
| `inline` hoặc không có | Tải file + trang trắng trong webview | Xem trực tiếp trong webview |
| `attachment` | Tải file + trang trắng | Không tải; báo "Không tải được dữ liệu…" |

- Sửa: hạn chế thiết kế luồng tải file; hiển thị PDF trong app bằng **`react-pdf@5.x`** (bản mới không tương thích nhiều máy cũ). API `openDocument` (mở PDF từ URL) cũng có trong SDK — xem `api-catalog.md`.

## 18. Import `zmp-sdk` từ Cocos Creator (Mini Game)
```ts
import "reflect-metadata";
import sdk, { SDKCreator } from "zmp-sdk";

(sdk["default"] as SDKCreator).getAccessToken();
```
`[CHƯA XÁC MINH]` Đoạn trên chép từ docs; type `zmp-sdk@2.54.0` **không** export `SDKCreator` (TS2614) — trong dự án React/Vite thường hãy dùng `import { getAccessToken } from "zmp-sdk"`. Hoặc tải `zmp-sdk` từ CDN.

## 19. TailwindCSS không áp style mới ở Device mode
- Nguyên nhân: Device Mode (không bật Kết nối trực tiếp) với Vite **2.6.x**.
- Sửa: `npm i vite@^2.9`; dùng Extension thì chạy `Developer: Reload Window`. (Dự án theo template hiện tại dùng Vite 5 — không gặp lỗi này.)

## 20. `adb is not recognized…` / `command not found: adb`
- Nguyên nhân: "Kết nối trực tiếp" của Device Mode cần **Android Debug Bridge**; máy chưa cài hoặc chưa thêm vào PATH.
- Sửa: cài adb (developer.android.com/tools/adb), cấu hình PATH, kiểm tra `adb` chạy được từ terminal.

## 21. Trang trắng / 404 khi điều hướng / không tải asset (dự án tự cấu hình)
`[ZALO]` từ `/docs/MA/intro/getting-started/convert-web-app-to-mini-app`:
- Router base sai → đặt basename `/zapps/<MINI_APP_ID>` (hoặc dùng `ZMPRouter`/`getBasePath()` — `project-setup.md` §5).
- Public path sai khi code splitting → Vite `base: "./"`; Webpack `__webpack_public_path__ = \`./${window.APP_VERSION}/\``.
- Root element không phải `#app` → index của Zalo mount vào `id="app"`.
- `listCSS`/`listSyncJS` thiếu file → khai báo theo `index.html` build (hoặc dùng `zmp-vite-plugin`).
- iOS không tải được module động (Vite) → tắt polyfill module preload (`build.polyfillModulePreload: false` theo docs; Vite ≥ 4: `build.modulePreload: { polyfill: false }` — `[KHUYẾN NGHỊ]`).

## 22. Kẹt ở Splash Loading
- `[ZALO]` `app-config.json` có `selfControlLoading: true` nhưng không gọi `closeLoading()` → Mini App kẹt ở Splash Loading.
- Sửa: gọi `closeLoading()` (SDK 2.17.0) trong `useEffect` của trang đầu tiên, ngoài mọi nhánh điều kiện; hoặc bỏ cờ.

## 23. Dữ liệu `localStorage`/`sessionStorage`/cookie không tồn tại
- `[ZALO]` Mini App không hỗ trợ các API này → dùng `nativeStorage` (đã xin quyền) và header `Authorization` thay cookie. Xem `storage.md`.

## Các lỗi khác — quy trình chung
1. `[ZALO]` Cập nhật bản mới nhất của ZMP SDK, ZaUI, CLI, Extension và app Zalo trên điện thoại.
2. Tra mã lỗi SDK trong `error-codes.md`.
3. Tìm trên Zalo Mini App Community; nếu chưa có, đặt câu hỏi mới.
