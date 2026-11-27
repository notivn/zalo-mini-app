# `app-config.json` — cấu hình runtime của Zalo Mini App

Mục đích: tra cứu đầy đủ mọi trường của `app-config.json` (kiểu, mặc định, phiên bản tối thiểu), cách `listCSS`/`listSyncJS`/`listAsyncJS` được sinh ra, và mẫu cấu hình theo kiểu app.

Nguồn:
- `/docs/MA/devtools/app-config` (cập nhật 9/11/2026)
- `/docs/MA/intro/getting-started/convert-web-app-to-mini-app` (9/11/2026)
- `/docs/MA/api/user-interface/interative/closeLoading`, `/docs/MA/api/user-interface/view/configAppView` (9/11/2026)
- Mã nguồn `zmp-vite-plugin@1.1.6` (`dist/index.mjs`, `dist/index.d.ts`), `zmp-cli-core@1.1.8` (`dist/esm/types/app-config.d.ts`)
- Template chính thống `github.com/Zalo-MiniApp/zmp-blank-templates` (nhánh `vite-5-typescript`), `zaui-market`, `zaui-coffee`

Kiểm chứng: 2026-11-27

---

## 1. Vị trí & vai trò

- `[ZALO]` File **phải** nằm ở **thư mục gốc** dự án; nội dung là một JSON object (`/docs/MA/devtools/app-config`).
- `[ZALO]` Sau khi deploy, Mini App **không dùng `index.html` của bạn** mà dùng file index do Zalo sinh ra; file đó nạp CSS/JS theo `listCSS`/`listSyncJS`/`listAsyncJS` và mount vào `<div id="app">` (`/docs/MA/intro/getting-started/convert-web-app-to-mini-app`).
- `[ZALO]` Plugin `zmp-vite-plugin` đọc `./app-config.json` ở gốc, rồi khi build **ghi một bản `app-config.json` mới vào thư mục output** (mặc định `www/`) với 3 danh sách tài nguyên đã điền tự động (mã nguồn `zmp-vite-plugin@1.1.6`). Nếu truyền `options` cho plugin thì file gốc **bị bỏ qua**.
- File JSON thuần: **không có comment, không dấu phẩy thừa**.

## 2. Trường cấp gốc

| Trường | Kiểu | Bắt buộc | Mô tả |
|---|---|---|---|
| `app` | object | **có** | Cấu hình giao diện ban đầu (status bar, action bar…) |
| `listCSS` | `string[]` | không | CSS cần nạp |
| `listSyncJS` | `string[]` | không | Script tải song song với quá trình phân tích trang, **thực thi đồng bộ theo thứ tự trong danh sách** |
| `listAsyncJS` | `string[]` | không | Script tải song song, **thực thi bất đồng bộ theo thứ tự tải xong** (file nào tải xong trước chạy trước) |

Trường khác gặp trong thực tế (không có trong bảng docs):
- `debug: boolean` — xuất hiện trong mẫu `zmp init` của docs convert-web-app (`"debug": false`) và kiểu `AppConfig` của `zmp-cli-core`. `[CHƯA XÁC MINH]` tác dụng runtime; docs không mô tả. Để `false` hoặc bỏ.
- `pages: string[]` — `zmp-vite-plugin` luôn ghi `pages: []` vào bản build. Không cần tự khai báo.
- `template: object` — template ZaUI (vd. `zaui-market`) dùng để chứa cấu hình riêng của app (`apiUrl`, `oaIDtoOpenChat`…), đọc qua `window.APP_CONFIG`. Giá trị này tới được app vì `src/app.ts` `import appConfig from "../app-config.json"` (đóng vào bundle) rồi gán `window.APP_CONFIG` nếu chưa có — **không** nhờ bản `www/app-config.json` (plugin bỏ trường này khi build). `[KHUYẾN NGHỊ]` Không đặt secret vào đây — file này được phát hành công khai cùng bundle.

## 3. Object `app`

| Trường | Kiểu | Mặc định | Mô tả | Tối thiểu |
|---|---|---|---|---|
| `title` | string | — | **Bắt buộc.** Tên ứng dụng | — |
| `headerTitle` | string \| `{ en, vi, my }` | — | Tiêu đề trên thanh điều hướng mặc định | Object ngôn ngữ: iOS 22.03.01.r2 / Android 21.09.01 |
| `headerColor` | hex string \| `{ light, dark }` | — | Màu status bar + nav bar (khi `statusBar: "normal"`) | Object theme: iOS 22.03.01.r2 / Android 21.09.01 |
| `textColor` | `"white"` \| `"black"` \| `{ light, dark }` | — | Màu chữ/biểu tượng trên nav bar và status bar | như trên |
| `leftButton` | `"none"` \| `"back"` | `"back"` | Nút bên trái nav bar. `back` không hiện ở trang đầu tiên | — |
| `statusBar` | `"normal"` \| `"hidden"` \| `"transparent"` | `"normal"` | `transparent`: status bar trong suốt, icon vẫn hiện, nằm đè lên app | API 2.25.0 · Zalo 23.02.01.r2 |
| `actionBarHidden` | boolean | `false` | Ẩn thanh điều hướng mặc định của Zalo | API 2.25.0 · Zalo 23.02.01.r2 |
| `hideAndroidBottomNavigationBar` | boolean | `false` | Ẩn thanh điều hướng dưới của Android | API 2.25.0 · Zalo 23.02.01.r2 |
| `hideIOSSafeAreaBottom` | boolean | `false` | Ẩn vùng "Safe Area Inset Bottom" trên iOS | API 2.25.0 · Zalo 23.02.01.r2 |
| `selfControlLoading` | boolean | `false` | `true` → Splash Loading **không tự tắt**; phải gọi `closeLoading()` | API 2.17.0 |

Nguồn bảng: `[ZALO]` `/docs/MA/devtools/app-config`.

Ghi chú về các giá trị khác:
- `[ZALO]` Object ngôn ngữ `headerTitle`: `en`, `vi`, `my` (Myanmar — **chỉ Android**). Zalo chưa hỗ trợ cấu hình theo ngôn ngữ → dùng giá trị `vi`.
- `[ZALO]` Object theme (`headerColor`, `textColor`): `light`, `dark`. Zalo chưa hỗ trợ → dùng giá trị `light`.
- `[CHƯA XÁC MINH]` Kiểu `AppConfigApp` trong `zmp-cli-core@1.1.8` còn khai báo `orientation`, `textAlign` (`left|center`), `statusBarColor`, và `leftButton` gồm thêm `"home" | "both"`; docs convert-web-app có ví dụ dùng `statusBarColor`. Docs app-config hiện tại **không** liệt kê các trường/giá trị này, và kiểu của `zmp-vite-plugin@1.1.6` chỉ cho `leftButton: "none" | "back"`. → Chỉ dùng các trường trong bảng trên. Muốn căn giữa tiêu đề lúc chạy thì dùng `configAppView({ actionBar: { textAlign: "center" } })` (có trong docs).
- Template `zmp-blank-templates` dùng: `statusBar: "transparent"`, `actionBarHidden: true`, `hideIOSSafeAreaBottom: true`, `textColor: { light: "black", dark: "white" }` — tức header tự vẽ bằng ZaUI.

## 4. `listCSS` / `listSyncJS` / `listAsyncJS`

### 4.1 Dự án dùng `zmp-vite-plugin` (mặc định của mọi template)
- `[ZALO]` Để cả 3 mảng **rỗng** trong file gốc. Khi `vite build`, plugin tự điền (mã nguồn `zmp-vite-plugin@1.1.6`):
  - `listCSS` = mọi file `.css` trong bundle + giá trị bạn khai báo thêm.
  - `listSyncJS` = các entry chunk + giá trị khai báo thêm.
  - `listAsyncJS` = các chunk mà entry import tĩnh (module preload) + giá trị khai báo thêm.
- Plugin cũng đặt `base: "./"` khi build (**luôn ghi đè**, kể cả `base: ""` của template), `outDir` mặc định `www`, `build.target` mặc định `es2015`, `cssTarget` `["es2015","safari13.1"]`, tên file `assets/[name].[hash].module.js` (4 mục sau chỉ áp dụng khi bạn **không** tự đặt).
- Bản `www/app-config.json` do plugin ghi **chỉ gồm** `app`, `listCSS`, `listSyncJS`, `listAsyncJS`, `pages: []` — các trường khác của file gốc (`template`, `debug`…) bị bỏ.

### 4.2 Dự án tự build (convert web app, không dùng plugin)
`[ZALO]` Tự liệt kê file mà `index.html` sau build đang nạp (`/docs/MA/intro/getting-started/convert-web-app-to-mini-app`):

```html
<!-- dist/index.html sau khi build -->
<script type="module" crossorigin src="./assets/index.cafa2549.module.js"></script>
<link rel="stylesheet" href="./assets/index.3fce1f81.css" />
```

```json
{
  "app": { "title": "My App" },
  "listCSS": ["assets/index.3fce1f81.css"],
  "listSyncJS": ["assets/index.cafa2549.module.js"],
  "listAsyncJS": []
}
```

- Đường dẫn tương đối với thư mục build, **không** có `./` đầu.
- `[ZALO]` Có lệnh `zmp sync-config <source>` (zmp-cli 4.0.7, mô tả trong help: "Automatically update app-config.json resources list based on index.html", tuỳ chọn `-r, --root-element <selector>` mặc định `#app`). `[CHƯA XÁC MINH]` cú pháp chi tiết — chạy `zmp sync-config --help`.
- `[KHUYẾN NGHỊ]` Mỗi file ngoài bundle làm chậm cold start, tính vào giới hạn 10MB/3MB, và là bề mặt tấn công nếu tải từ CDN bên thứ ba.

## 5. Quan hệ với `configAppView()` lúc chạy

`app-config.json` quyết định giao diện **lúc khởi động**. Đổi theo từng màn hình thì gọi `configAppView` (SDK 2.25.0, Android/iOS 23.02.01.r2) — `[ZALO]` `/docs/MA/api/user-interface/view/configAppView`:

```ts
import { configAppView } from "zmp-sdk";

await configAppView({
  headerColor: "#FFFFFF",
  headerTextColor: "black",          // "white" | "black"
  statusBarType: "normal",           // "normal" | "hidden" | "transparent"
  hideAndroidBottomNavigationBar: false,
  hideIOSSafeAreaBottom: false,
  actionBar: { title: "Giỏ hàng", leftButton: "back", textAlign: "left", hide: false },
});
```

Lưu ý tên trường khác nhau: file config dùng `textColor`/`statusBar`/`actionBarHidden`; API dùng `headerTextColor`/`statusBarType`/`actionBar.hide`.

## 6. Bẫy nghiêm trọng

1. **`selfControlLoading: true` mà không gọi `closeLoading()`** → `[ZALO]` Mini App kẹt ở Splash Loading (`/docs/MA/api/user-interface/interative/closeLoading`). Gọi `closeLoading()` trong component render đầu tiên, ngoài mọi nhánh điều kiện. Docs: chỉ bật khi cần (giảm layout shift); splash sẽ đóng muộn hơn bình thường.
2. **Ẩn action bar / status bar trong suốt / ẩn safe area mà không chừa vùng an toàn** → nội dung bị notch/home indicator che. `[KHUYẾN NGHỊ]` dùng `Header`/`Page` của `zmp-ui` (đã xử lý safe area) hoặc biến CSS safe-area của ZaUI — tra skill/tài liệu ZaUI để lấy đúng tên biến.
3. **Đặt nút dưới menu cố định của Zalo** (góc trên bên phải, không tuỳ biến được) → `[ZALO]` vi phạm tiêu chí kiểm duyệt UI (`/docs/MA/intro/censorship-overview`, `/docs/MA/intro/zalo-mini-program-design-guidelines`).
4. **Tương phản `headerColor` × `textColor` kém** — `textColor` chỉ có `white`/`black`. Có dark mode thì khai báo cả `light`/`dark`.
5. **Dùng trường cần API 2.25.0 trên Zalo cũ** — `[KHUYẾN NGHỊ]` thiết kế sao cho nếu trường bị bỏ qua thì giao diện vẫn dùng được.

## 7. Mẫu cấu hình

### A. Header tự vẽ bằng ZaUI (giống template chính thống)
```json
{
  "app": {
    "title": "My Mini App",
    "textColor": { "light": "black", "dark": "white" },
    "statusBar": "transparent",
    "actionBarHidden": true,
    "hideIOSSafeAreaBottom": true,
    "hideAndroidBottomNavigationBar": false
  },
  "listCSS": [],
  "listSyncJS": [],
  "listAsyncJS": []
}
```

### B. Dùng header native của Zalo
```json
{
  "app": {
    "title": "My Mini App",
    "headerTitle": { "vi": "Trang chủ", "en": "Home" },
    "headerColor": { "light": "#FFFFFF", "dark": "#121212" },
    "textColor": { "light": "black", "dark": "white" },
    "leftButton": "back",
    "statusBar": "normal",
    "actionBarHidden": false
  },
  "listCSS": [],
  "listSyncJS": [],
  "listAsyncJS": []
}
```

### C. Toàn màn hình, tự quản splash
```json
{
  "app": {
    "title": "My Mini App",
    "statusBar": "transparent",
    "actionBarHidden": true,
    "hideAndroidBottomNavigationBar": true,
    "hideIOSSafeAreaBottom": true,
    "selfControlLoading": true
  },
  "listCSS": [],
  "listSyncJS": [],
  "listAsyncJS": []
}
```
Bắt buộc kèm `closeLoading()`.

## 8. Phân biệt các file cấu hình

| File | Ai đọc | Nội dung | Commit? |
|---|---|---|---|
| `app-config.json` | Runtime Zalo (bản trong `www/`) + `zmp-vite-plugin` | title, header, status bar, safe area, danh sách tài nguyên | Có |
| `zmp-cli.json` | `zmp-cli` / VS Code Extension | metadata scaffold: `name`, `framework`, `cssPreProcessor`, `includeTailwind`, `package`, `stateManagement`, `template`, `theming`… | Có (template chính thống commit file này; chứa `cwd` tuyệt đối của máy tạo — vô hại) |
| `.env` (gốc) | `zmp-cli` | `APP_ID` (Mini App ID), `ZMP_TOKEN` (token deploy) | **Không** (template có `.env` trong `.gitignore`) |

Nguồn: `zmp-cli@4.0.7` `config/index.js` (chuỗi `zmp-cli.json`, `/.env`, `APP_ID`, `ZMP_TOKEN`); `[ZALO]` docs convert-web-app: "`.env` chứa các biến môi trường cần thiết phục vụ cho việc deploy".

## 9. Checklist

- [ ] `app.title` có giá trị; JSON hợp lệ.
- [ ] Dùng `zmp-vite-plugin` → 3 mảng tài nguyên để rỗng; tự build → đã liệt kê đúng file từ `index.html` build.
- [ ] `selfControlLoading: true` → có `closeLoading()`.
- [ ] Ẩn action bar/safe area → layout chừa vùng an toàn, không đặt nút dưới menu Zalo.
- [ ] Màu header/chữ đủ tương phản ở cả light và dark.
- [ ] Không có secret trong file (kể cả trong `template`).
