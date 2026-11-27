---
name: zalo-mini-app
description: Tra cứu nền tảng Zalo Mini App đã kiểm chứng với docs chính thức - mô hình runtime (WebView + ZJSBridge, origin h5.zdn.vn), stack chuẩn (React 18, Vite 5, zmp-vite-plugin, zmp-ui, zmp-sdk), app-config.json, router /zapps/<APP_ID>, zmp-cli (login/init/start -D/deploy, CI/CD), giới hạn 10MB/3MB và quota deploy, lưu trữ (nativeStorage, LFS, không localStorage/cookie), entry point & deep link, catalog API zmp-sdk, quyền & scope, mã lỗi, sự cố CORS. Dùng TRƯỚC khi viết code gọi zmp-sdk, tạo/cấu hình dự án, deploy/phát hành, hoặc gỡ lỗi Mini App. Use when building, configuring, debugging or publishing a Zalo Mini App. Keywords - Zalo Mini App, ZMP, zmp-sdk, zmp-ui, ZaUI, zmp-cli, zmp deploy, app-config.json, getAccessToken, getPhoneNumber, getUserInfo, authorize, nativeStorage, LFSStorage, openWebview, openMiniApp, getRouteParams, deep link zalo.me/s, zDebug, CORS h5.zdn.vn, mã lỗi -1403 -201 -1401, kiểm duyệt Mini App.
---

# Zalo Mini App — nền tảng, dự án, vòng đời, API

Kiểm chứng: 2026-11-27 với docs.zaloplatforms.com/docs/MA (cập nhật 9/11/2026), `zmp-sdk@2.54.0`, `zmp-ui@1.11.15-2`, `zmp-cli@4.0.7`, `zmp-vite-plugin@1.1.6`, template `github.com/Zalo-MiniApp`.
Nhãn: `[ZALO]` docs/mã nguồn chính thức · `[KHUYẾN NGHỊ]` thực hành tốt/suy luận · `[CHƯA XÁC MINH]` cần kiểm tra.

## Cách dùng

1. Xác định việc cần làm → mở đúng file ở **Bảng định tuyến** cuối trang. Không đoán API, giới hạn, mã lỗi.
2. Viết code gọi `zmp-sdk`: kiểm tra **min version**, **quyền/scope**, **mã lỗi** của API đó.
3. Vẫn không chắc → đọc type trong `node_modules/zmp-sdk/index.d.ts` (JSDoc có `@minimumVersion`, `@zaloOnly`, `@requirePermission`, `@deprecated`), rồi mới tới docs online. Lưu ý: vài tham số docs ghi "mặc định" nhưng type bắt buộc truyền (`openDocument`, `chooseImage`, `LFSStorage.getFileInfo`, `openProfilePicker`) — xem `api-catalog.md`.

## Mô hình runtime

- `[ZALO]` Web app (HTML/CSS/JS) chạy trong **WebView của app Zalo**; gọi tính năng native qua **ZJSBridge**. Origin thật: **`https://h5.zdn.vn`**, chạy trong **Secure Context**.
- `[ZALO]` Zalo đóng gói + host + CDN + **cache trong app Zalo**; bản mới tự tải khi mở. Index do Zalo sinh ra, mount vào **`<div id="app">`**, nạp file theo `app-config.json`.
- `[ZALO]` URL trang khi chạy thật: **`/zapps/<MINI_APP_ID>/...`** → router cần basename `/zapps/${window.APP_ID}` (`ZMPRouter` của zmp-ui tự làm).
- `[ZALO]` Không có `localStorage` / `sessionStorage` / cookie. Danh tính lấy từ tài khoản Zalo; ID người dùng mã hoá **theo Zalo App** (Zalo App ≠ Mini App; một Zalo App chứa nhiều Mini App).
- `[ZALO]` Browser/simulator chỉ xem giao diện. API cần Zalo thật (`getAccessToken`, `getPhoneNumber`, `getLocation`, `followOA`, `openShareSheet`, Checkout…) → **Device mode** `zmp start -D`.

## Giới hạn cứng

| Hạng mục | Giá trị |
|---|---|
| Kích thước phiên bản / mỗi file | **10MB / 3MB** |
| Quota deploy | **300/tháng** Development · **60/tháng** Testing |
| Native Storage | **5MB**, đầy thì tự xoá dữ liệu cũ nhất; chỉ string |
| LFS local data | **10MB/app**, đầy → lỗi `-300` |
| Build target mặc định | **ES2015** (`zmp-vite-plugin`) |
| Vite | `zmp-vite-plugin@1.1.6` peer `^4.2.0 \|\| ^5.0.0` → **không Vite 6/7** |
| `authorize` | tối đa **3 scope**/lần |
| Token `getPhoneNumber` / `getLocation` | dùng **1 lần**, hết hạn **2 phút**, đổi ở **server** |
| Kiểm duyệt UI | 1 hành động chính/màn hình · tap target ≥ 44×44pt · bottom nav ≤ 4 tab · loading khi > 300ms · không che menu Zalo góc trên phải |

## Bẫy nghiêm trọng nhất

1. **Admin/Developer bỏ qua kiểm tra quyền.** API cần Zalo duyệt (SĐT, vị trí, camera, `openMediaPicker`, QR, shortcut, `keepScreen`, rung, network, lưu ảnh, **Native Storage**…) chạy ngon với tài khoản dev nhưng lỗi `-1403` với người dùng thật. Khai báo quyền trong **cùng bản Testing gửi duyệt** (bản Dev/Testing chỉ mở được bằng tài khoản Developer/Admin) và **kiểm tra lại bằng tài khoản Zalo thường trên bản Live ngay sau publish**. → `permissions.md` §1
2. **CORS ở server**: `Access-Control-Allow-Origin: https://h5.zdn.vn` — **một** origin mỗi response (không nối bằng dấu phẩy), trả cả cho **`OPTIONS`** preflight, cho phép header `Authorization`. Chỉ `https://<domain>` với SSL hợp lệ (không http, không IP). → `troubleshooting.md` §1
3. **Ảnh phải `import`** (`import img from "@/static/a.png"`), không dùng chuỗi `/a.png` hay `public/` — chạy localhost nhưng vỡ trên Zalo.
4. **Không có localStorage/cookie**: dùng `nativeStorage` (đồng bộ, string, cần quyền) và gửi JWT qua header `Authorization`. Thư viện persist mặc định dùng localStorage → phải đổi adapter. → `storage.md`
5. **Secret chỉ ở server**: App Secret, private key Checkout, OpenAPI, đổi token SĐT/vị trí, gửi thông báo — gọi từ client là lỗ hổng và còn bị CORS/IP chặn.
6. **`selfControlLoading: true` mà quên `closeLoading()`** → app kẹt splash.
7. **`setStorage/getStorage/removeStorage/clearStorage/getStorageInfo()` đã deprecated** (SDK 2.54.0) → `nativeStorage.*`. `openShareSheet` type `"zmp"` ngừng từ 2.53.4 → `"zmp_deep_link"`.
8. **Mọi trang có thể là trang đầu tiên** (deep link, QR, shortcut, chia sẻ, OA menu) → trang tự nạp dữ liệu, xử lý tham số thiếu; nghe `EventName.OpenApp` khi app được mở lại từ nền. → `entry-points.md`
9. **Feature-detect**: mỗi API có min SDK (và đôi khi min Zalo). Lúc build: `zmp-sdk` đã cài phải ≥ `@minimumVersion` của API. Lúc chạy: bắt lỗi `-1404` (Zalo quá cũ) → fallback + nút `requestUpdateZalo()`; LFS dùng `isSupportLFS()`. **Không** dùng `getSystemInfo().apiVersion` để dò — đó là hằng số phiên bản gói `zmp-sdk` đóng trong bundle (mã nguồn `apis/common/apis/general/getSystemInfo.js`), không phản ánh khả năng app Zalo của người dùng.
10. **Mở link ngoài bằng `openWebview`**, không `window.open`; điều hướng ra bên thứ ba chưa được chấp thuận là lý do bị từ chối duyệt.

## Import & kiểu gọi

```ts
// Both entry points export the same API set (verified on zmp-sdk 2.54.0).
// Current API pages use "zmp-sdk"; older guides use "zmp-sdk/apis".
import { getAccessToken, nativeStorage, events, EventName } from "zmp-sdk";

try {
  const token = await getAccessToken();      // most APIs: Promise + optional success/fail callbacks
} catch (error) {
  const code = (error as { code?: number }).code; // AppError { code, message }
}
```
API **đồng bộ** (không Promise): `getSystemInfo()`, `getRouteParams()`, `nativeStorage.*`. `closeApp()` trả Promise.

## Chọn API nhanh

| Việc cần làm | API (`from "zmp-sdk"`) | Min SDK | Quyền / lưu ý |
|---|---|---|---|
| ID người dùng (theo Zalo App) | `getUserID()` | 2.32.2 | không cần xác nhận |
| Tên + avatar | `getUserInfo({ autoRequestPermission: true })` | — | scope `scope.userInfo` (người dùng đồng ý); từ chối → `-1401` |
| Đăng nhập backend | `getAccessToken()` → server gọi `graph.zalo.me/v2.0/me` + `appsecret_proof` | 2.35.0 không cần xác nhận | không đặt secret ở client |
| Số điện thoại | `getPhoneNumber()` → `{ token }` → server đổi | 2.13.0 | `scope.userPhonenumber` + **Zalo duyệt**; token 1 lần/2 phút |
| Vị trí | `getLocation()` → `{ token }` → server đổi | — | `scope.userLocation` + **Zalo duyệt** |
| Xin quyền chủ động | `authorize({ scopes })` | 2.34.0 | ≤ 3 scope; từ chối → `-201` |
| Trạng thái quyền | `getSetting()` → `authSetting` | 2.31.0 | gọi trước `authorize` |
| Lưu chuỗi nhỏ | `nativeStorage.setItem/getItem` | 2.43.0 | **Zalo duyệt**; 5MB; JSON.stringify |
| Lưu file | `LFSStorage.saveFile` | 2.51.0 + Android 25.11.02 / iOS 25.12.02 | `isSupportLFS()` trước; 10MB |
| Chọn ảnh/video/file | `openMediaPicker()` | 2.18.11 | cần xin quyền (trang lỗi thường gặp) |
| Quét QR | `scanQRCode()` | 2.5.3 | **Zalo duyệt** |
| Mở web ngoài | `openWebview({ url, config: { style } })` | 2.11.0 | `style` nằm trong `config` (theo `.d.ts`) |
| Mở Mini App khác | `openMiniApp({ appId, path?, params? })` | 2.7.0 | |
| Trả dữ liệu cho app trước | `sendDataToPreviousMiniApp({ data })` | 2.13.0 | app trước nghe `EventName.OnDataCallback` |
| Tham số deep link/trang | `getRouteParams()` | 2.11.0 | đồng bộ, `Record<string, string>` |
| Ngữ cảnh chat | `getContextAsync()` | 2.22.0 (Android 22.06.02) | chỉ khi mở từ menu mở rộng trong chat |
| Thông tin app (link, QR) | `getAppInfo()` | — | `appUrl`, `qrCodeUrl`, `version` |
| Hệ thống/phiên bản | `getSystemInfo()` | 2.4.0 | đồng bộ; `apiVersion` (= phiên bản gói `zmp-sdk` trong bundle, không dùng để feature-detect), `zaloVersion` (mã phiên bản app Zalo), `platform`, `zaloTheme` |
| Chia sẻ trang hiện tại | `openShareSheet({ type: "zmp_deep_link", data })` | 2.25.7 | title ≤ 100, description ≤ 400 ký tự |
| Theo dõi OA | `followOA({ id })` / `showOAWidget({ id })` | 2.5.3 / 2.38.0 | từ chối → `-201`; điều kiện quyền: `permissions.md` |
| Shortcut màn hình chính | `createShortcut({ params })` | 2.16.1 (`params` 2.16.3) | **Zalo duyệt** |
| Toast | `showToast({ message })` | 2.5.3 | |
| Tắt splash tự quản | `closeLoading()` | 2.17.0 | chỉ khi `selfControlLoading: true` |
| Đổi header lúc chạy | `configAppView({...})` | 2.25.0 | |
| Vòng đời | `events.on(EventName.AppPaused/AppResumed/NetworkChanged/OpenApp/WebviewClosed, cb)` | 2.13.0 (OpenApp 2.16.0, WebviewClosed 2.30.0) | `EventName` alias từ 2.25.2 |

Đầy đủ tham số, kiểu trả về, nhóm còn lại (camera, media, thanh toán, quảng cáo, widget…): `references/api-catalog.md`.

## Stack & lệnh tối thiểu

React 18.3 + TypeScript · Vite 5 + `zmp-vite-plugin` · `zmp-ui` (`zmp-ui/zaui.css`) · `zmp-sdk` · Tailwind 3 · state: jotai 2 hoặc zustand (template chính thống) · `zmp-cli` global.

```bash
npm install -g zmp-cli
zmp login            # QR via Zalo app (Admin/Developer account) or access token
zmp init             # new project from template, or "deploy only" for an existing web app
zmp start            # browser preview (UI only)
zmp start -D         # Device mode: run inside the real Zalo app
zmp deploy           # Development (overwritten) or Testing (numbered, can be submitted for review)
```
Phát hành: xác thực Mini App (KYB) → deploy Testing → Gửi xét duyệt → Đã duyệt → Publish. Debug bản Live: `https://zalo.me/s/<MINI_APP_ID>/?zDebug=true`.

## Bảng định tuyến

| Cần | Đọc |
|---|---|
| Stack, cấu trúc thư mục, `vite.config`, router `/zapps/<APP_ID>`, ảnh, env, TypeScript, scripts, lệnh `zmp-cli`, Extension, Device mode, debug, quota, loại phiên bản, quy trình phát hành, CI/CD | [references/project-setup.md](references/project-setup.md) |
| Mọi trường `app-config.json`, `listCSS/listSyncJS/listAsyncJS`, mẫu cấu hình, `configAppView` | [references/app-config.md](references/app-config.md) |
| `nativeStorage` vs API storage cũ vs LFS, giới hạn, xoá dữ liệu, cache, token xác thực | [references/storage.md](references/storage.md) |
| Entry point, deep link `zalo.me/s/<appId>`, `getRouteParams`, `openMiniApp`, `sendDataToPreviousMiniApp`, `getContextAsync`, chia sẻ, QR, shortcut, OA menu | [references/entry-points.md](references/entry-points.md) |
| Sự cố: CORS/preflight, https, ảnh, API server-server, lỗi chỉ người dùng thường, deploy limit, file size, ES2015, CI/CD, PDF, adb… | [references/troubleshooting.md](references/troubleshooting.md) |
| Catalog đầy đủ API `zmp-sdk`: import, tham số, kiểu trả về, min version, ví dụ | [references/api-catalog.md](references/api-catalog.md) |
| Ma trận quyền & luồng xin đồng ý (Zalo duyệt vs người dùng cho phép, scope, `authorize`) | [references/permissions.md](references/permissions.md) |
| Bảng mã lỗi và cách xử lý từng mã | [references/error-codes.md](references/error-codes.md) |
