# Thiết lập dự án & vòng đời phát triển Zalo Mini App

Mục đích: stack chuẩn đã kiểm chứng, cấu trúc thư mục, cấu hình Vite/router/ảnh/env/TypeScript, lệnh `zmp-cli`, Device mode, debug, CI/CD, hạn mức deploy, các loại phiên bản và quy trình phát hành.

Nguồn:
- `/docs/MA/devtools/cli/intro`, `/cli/login`, `/cli/init`, `/cli/start`, `/cli/deploy` (9/11/2026)
- `/docs/MA/devtools/ext/install`, `/ext/init`, `/ext/start`, `/ext/deploy` (9/11/2026)
- `/docs/MA/intro/getting-started`, `/intro/getting-started/convert-web-app-to-mini-app`, `/intro/getting-started/frequently-solved-issues`, `/intro/overview`, `/intro/public-mini-program`, `/intro/censorship-overview`, `/intro/request-permission`, `/intro/intro/what-is-miniapp`, `/intro/intro/terminology`, `/intro/intro/mini-app-account` (9/11/2026)
- npm: `zmp-cli@4.0.7` (help strings, `config/index.js`), `zmp-cli-core@1.1.8` (`dist/esm/config.js`), `zmp-vite-plugin@1.1.6`, `zmp-ui@1.11.15-2` (`esm/components/router/ZMPRouter.js`), `zmp-sdk@2.54.0`, `zmp-developer-token@3.1.0` (README)
- GitHub `Zalo-MiniApp/zmp-blank-templates` (nhánh `vite-5-typescript`), `zaui-coffee` (gồm `.github/workflows/zalo-mini-app.yml`), `zaui-market`, và `package.json` của 9 template trong `https://miniapp.zaloplatforms.com/static/static/templates/index.json`

Kiểm chứng: 2026-11-27

---

## 1. Mô hình runtime (đọc trước khi code)

- `[ZALO]` Mini App là web app (HTML/CSS/JS) chạy trong **WebView của app Zalo**, gọi tính năng native qua **ZJSBridge** (JavaScript Bridge) — `/docs/MA/intro/intro/what-is-miniapp`.
- `[ZALO]` Origin khi chạy thật: **`https://h5.zdn.vn`**; chạy trong **Secure Context** (HTTPS + domain hợp lệ + SSL còn hạn) — `/docs/MA/intro/intro/terminology`.
- `[ZALO]` Code được Zalo đóng gói, host, phân phối qua CDN, **cache trong app Zalo** (lần mở sau gần như tức thì, có thể load offline); bản mới tự tải khi người dùng mở app.
- `[ZALO]` Không hỗ trợ `localStorage`, `sessionStorage`, `Cookie` → dùng Native Storage; gửi xác thực qua **header**, không qua cookie (`/docs/MA/intro/best-practices/call-restful-api`). Xem `storage.md`.
- `[ZALO]` Một **Zalo App** (developers.zalo.me) chứa một hoặc nhiều **Mini App**; ID người dùng được mã hoá **theo Zalo App** (`/docs/MA/intro/intro/mini-app-account`). **Mini App ID ≠ Zalo App ID**.

## 2. Stack chuẩn (đã kiểm chứng)

Dữ liệu: template blank `zmp-blank-templates@vite-5-typescript` + 9 template ZaUI chính thống + npm registry ngày 2026-11-27.

| Package | Phiên bản khuyến nghị | Ghi chú |
|---|---|---|
| `react`, `react-dom` | `^18.3.1` | Mọi template dùng React 18 (18.2–18.3.1). `[KHUYẾN NGHỊ]` không lên React 19 khi template/zmp-ui chưa dùng. |
| `zmp-sdk` | `^2.54.0` | latest 2.54.0; template ghi `^2.53.3` |
| `zmp-ui` | `^1.11.15-2` | tag `latest` = 1.11.15-2; `next` = 1.12.0-beta.1. Import CSS `zmp-ui/zaui.css` |
| `vite` | `^5.4.21` | `[ZALO]` `zmp-vite-plugin@1.1.6` peer `vite ^4.2.0 \|\| ^5.0.0` → **không dùng Vite 6/7** |
| `zmp-vite-plugin` | `^1.1.6` | Bắt buộc trong template; xem §4 |
| `@vitejs/plugin-react` | `^4.x` (template `^4.3.1`) | |
| `react-router-dom` | `^7.x` | Template blank **không** khai báo trực tiếp — được cài kèm vì `zmp-ui@1.11.15-2` có dependency `^6.18.0 \|\| ^7.18.0`. Chỉ thêm vào `package.json` khi import trực tiếp (vd. `createBrowserRouter`) |
| `typescript` | `^5.x` (**tự cài**: `npm i -D typescript@^5`) | Template blank TS **không** có `typescript` trong `devDependencies` (Vite tự bỏ qua type khi build). Tag `latest` trên npm hiện là **7.x**, báo lỗi `TS5108` với `"moduleResolution": "node"` của template ⇒ ghim `^5`. Không có `typescript` cục bộ thì `npx tsc` tải nhầm gói `tsc` khác trên npm |
| `tailwindcss` | `^3.4.x` (+ `postcss`, `autoprefixer`) | 8/9 template dùng Tailwind 3; `zaui-uni` dùng Tailwind 4 |
| `sass` | `^1.x` | template blank dùng SCSS |
| State | **jotai `^2.x`** (blank, market, fashion, doctor) · **zustand** (bistro, lucky-wheel, menu, egovernment) · recoil (chỉ `zaui-coffee`) | Không có chuẩn bắt buộc. `[KHUYẾN NGHỊ]` dự án mới: jotai 2 (như template blank) hoặc zustand; tránh recoil (repo bị archive — nguồn cộng đồng, kiểm tra github.com/facebookexperimental/Recoil). Lưu ý jotai latest là 3.x, template dùng 2.x. |
| Server state | `@tanstack/react-query ^5` | dùng trong `zaui-uni`, `zaui-bistro`, `zaui-menu` |
| CLI | `zmp-cli@4.0.7` (cài global) | lệnh `zmp` |

`browserslist` của template: `Android >= 5, IOS >= 9.3, Edge >= 15, Safari >= 9.1, Chrome >= 49, Firefox >= 31, Samsung >= 5`.

## 3. Cấu trúc thư mục chuẩn

Từ template blank (Vite 5 + TS) — mã nguồn nằm trong `src/`; `vite.config.mts` đặt `root: "./src"` nhưng script build `vite build .` **ghi đè root thành thư mục gốc** (nơi có `index.html`) — xem §4:

```
.
├── app-config.json        # cấu hình runtime Mini App (bắt buộc, ở gốc) — xem app-config.md
├── zmp-cli.json           # metadata cho zmp-cli / VS Code Extension
├── .env                   # do zmp-cli tạo: APP_ID, ZMP_TOKEN — KHÔNG commit (.gitignore)
├── index.html             # <div id="app"></div> + <script type="module" src="/src/app.ts">
├── vite.config.mts        # root "./src", base "", plugins [zaloMiniApp(), react()]
├── tsconfig.json
├── tailwind.config.js · postcss.config.js
├── package.json
├── src/
│   ├── app.ts             # import CSS, gán window.APP_CONFIG, createRoot(#app)
│   ├── components/layout.tsx  # <App><SnackbarProvider><ZMPRouter><AnimationRoutes>…
│   ├── pages/index.tsx    # mỗi file một màn hình
│   ├── css/               # tailwind.scss, app.scss
│   ├── static/            # ảnh/svg — luôn import, không tham chiếu chuỗi
│   └── global.d.ts        # chỉ có ở template ZaUI; template blank không cần vì zmp-ui đã khai báo Window.APP_ID/APP_CONFIG (xem §5)
└── www/                   # output build (gitignored) — thứ được deploy
```

Template ZaUI lớn hơn thêm: `src/router.tsx` (`createBrowserRouter`), `src/state.ts`, `src/hooks.ts`, `src/utils/`, `src/mock/`.

`[KHUYẾN NGHỊ]` cho dự án thật (không phải yêu cầu của Zalo): gom mọi lời gọi `zmp-sdk` vào một lớp `src/services/zmp/` (dễ mock khi chạy browser, feature-detect, xử lý lỗi tập trung) và mọi `fetch` vào `src/services/api/`.

## 4. Vite config

Template chính thống (`vite.config.mts`):

```ts
import { defineConfig } from "vite";
import zaloMiniApp from "zmp-vite-plugin";
import react from "@vitejs/plugin-react";

export default () =>
  defineConfig({
    root: "./src",
    base: "",
    plugins: [zaloMiniApp(), react()],
    build: { assetsInlineLimit: 0 },
    resolve: { alias: { "@": "/src" } },
  });
```

`[KHUYẾN NGHỊ]` Thêm `envDir` trỏ **tuyệt đối** về thư mục chứa `vite.config.mts` để dev và build cùng đọc `.env*` ở gốc (lý do ở §7):

```ts
import { fileURLToPath } from "node:url";
// ...inside defineConfig({ ... }):
envDir: fileURLToPath(new URL(".", import.meta.url)), // project root, whatever Vite's root is
```
Đừng dùng `envDir: ".."`: `envDir` tương đối được tính theo `root`, mà `npm run build` (`vite build .`) đổi root thành thư mục gốc ⇒ `..` trỏ ra **ngoài** dự án (đã kiểm chứng bằng `resolveConfig` của Vite 5: dev đúng, build sai).

Những gì `zmp-vite-plugin@1.1.6` tự làm (mã nguồn `dist/index.mjs`):
| Thiết lập | Giá trị plugin đặt | Bạn tự đặt thì sao |
|---|---|---|
| `base` | `"./"` khi build (giữ nguyên khi `serve`) | **Luôn bị ghi đè** khi build — `base: ""` của template không có tác dụng lúc build |
| `build.outDir` | `www` | giữ giá trị của bạn |
| `build.target` | `es2015` | giữ giá trị của bạn |
| `build.cssTarget` | `["es2015", "safari13.1"]` | giữ giá trị của bạn |
| tên file JS | `assets/[name].[hash].module.js` | `rollupOptions.output.entryFileNames/chunkFileNames` của bạn thắng |
| `app-config.json` | ghi vào outDir, tự điền `listCSS/listSyncJS/listAsyncJS` | chỉ giữ `app` + 3 danh sách + `pages: []` (bỏ các trường khác như `template`, `debug`) |

Root thực tế (đã kiểm chứng bằng `resolveConfig` của Vite 5 trên template): `npm run build` (`vite build . --outDir www --emptyOutDir`) ⇒ root = **thư mục gốc**, output `www/` ở gốc; chạy `vite`/`vite build` không kèm `.` ⇒ root = `src/` (không thấy `index.html` ở gốc). Đừng xoá dấu `.` trong script build.

Dự án **không** dùng plugin (convert web app) — `[ZALO]` `/docs/MA/intro/getting-started/convert-web-app-to-mini-app`:
- Vite: đặt `base: "./"` và `rollupOptions.output.entryFileNames/chunkFileNames = "assets/[name].[hash].module.js"`; tự khai báo `listCSS/listSyncJS` (xem `app-config.md`).
- Webpack: `__webpack_public_path__ = \`./${window.APP_VERSION}/\`` trước khi render.
- Dynamic import lỗi trên iOS khi build bằng Vite: docs bảo tắt `build.polyfillModulePreload: false`. `[KHUYẾN NGHỊ]` option này là của Vite 2/3; từ Vite 4 trở đi tên mới là `build.modulePreload: { polyfill: false }` (tra docs Vite tương ứng phiên bản bạn dùng).
- `[ZALO]` Root element phải có **`id="app"`** vì index do Zalo sinh ra mount vào `#app`: `createRoot(document.getElementById("app"))`.

`[ZALO]` Target mặc định là **ES2015**. Thư viện dùng async generator / `for await` sẽ lỗi build (xem `troubleshooting.md`). Nâng `build.target` thì giảm tương thích máy cũ.

## 5. Router — base `/zapps/<APP_ID>`

- `[ZALO]` Khi chạy trên Zalo, URL trang có dạng `/zapps/<MINI_APP_ID>/...`; router tự viết phải dùng base **`/zapps/[APP_ID]`** (docs convert-web-app; Angular: `APP_BASE_HREF = "/zapps/[ZALO_MINI_APP_ID]"`). `zmp-cli-core` cũng dùng prefix `//h5.zdn.vn/zapps`.
- **Cách 1 — `ZMPRouter` của `zmp-ui` (template blank)**: tự đặt `basename`. Mã nguồn `zmp-ui@1.11.15-2`: `basename = "/zapps/" + window.APP_ID` khi `NODE_ENV === "production"` hoặc query `env` ∈ `TESTING_LOCAL | TESTING | DEVELOPMENT`; ngược lại `window.BASE_PATH || ""`. Có prop `memoryRouter` để dùng `MemoryRouter`.

```tsx
import { App, ZMPRouter, AnimationRoutes, Route, SnackbarProvider } from "zmp-ui";

export const Layout = () => (
  <App>
    <SnackbarProvider>
      <ZMPRouter>
        <AnimationRoutes>
          <Route path="/" element={<HomePage />} />
        </AnimationRoutes>
      </ZMPRouter>
    </SnackbarProvider>
  </App>
);
```

- **Cách 2 — `createBrowserRouter` (template `zaui-market`)**:

```ts
// src/utils/zma.ts — copied from official zaui-market template
export function getBasePath(): string {
  const appEnv = new URLSearchParams(window.location.search).get("env");
  if (import.meta.env.PROD || appEnv === "TESTING_LOCAL" || appEnv === "TESTING" || appEnv === "DEVELOPMENT") {
    return `/zapps/${window.APP_ID}`;
  }
  return window.BASE_PATH || "";
}
// createBrowserRouter(routes, { basename: getBasePath() })
```

```ts
// src/global.d.ts
declare interface Window {
  APP_ID?: string;     // injected by the Zalo runtime
  BASE_PATH?: string;
  APP_CONFIG: any;
}
```

- `[KHUYẾN NGHỊ]` Không hard-code Mini App ID vào base; dùng `window.APP_ID` như template. Không dùng `HashRouter` khi đã có cơ chế chuẩn.

## 6. Ảnh & tài nguyên tĩnh

- `[ZALO]` Ảnh đặt trong `public/` rồi dùng `<img src="/coffee.jpg">` chạy được ở localhost nhưng **không hiện trên Zalo**. Phải **import** để Vite đóng gói:

```tsx
import coffee from "@/static/coffee.jpg";
export const Hero = () => <img src={coffee} alt="" />;
```

- Template đặt `build.assetsInlineLimit: 0` (ảnh luôn thành file riêng, không base64 inline).
- `[ZALO]` Giới hạn **3MB/file, 10MB/phiên bản** → ảnh/video lớn đưa lên server/CDN của bạn (HTTPS).

## 7. Biến môi trường

- `[ZALO]` `.env` ở gốc do `zmp init` tạo, chứa biến phục vụ deploy (`zmp-cli` đọc `APP_ID`, `ZMP_TOKEN` — mã nguồn `config/index.js`). **Không commit** (template đã `.gitignore` `.env`). Docs CI/CD: không đặt biến môi trường hệ thống tên `ZMP_TOKEN` trên runner vì nó ghi đè `.env`.
- `[KHUYẾN NGHỊ]` Biến cho code client dùng cơ chế Vite: tiền tố `VITE_`; quy ước của kit là `VITE_API_BASE_URL` (đọc `import.meta.env.VITE_API_BASE_URL`, giá trị `https://<domain>`). Vite tìm `.env*` ở `envDir` (mặc định = root). Với template: `npm run build` (root = gốc) đọc `.env*` ở **gốc**, còn dev server theo `vite.config.mts` (root = `./src`) đọc ở **`src/`** (đã kiểm chứng bằng `resolveConfig`; `zmp start` gọi Vite thế nào thì `[CHƯA XÁC MINH]`) ⇒ đặt `envDir` tuyệt đối như mẫu ở §4 (`fileURLToPath(new URL(".", import.meta.url))`) để dev và build đọc cùng một chỗ.
- `zmp start` / `zmp build` / `zmp deploy` có tuỳ chọn `-M, --mode <m>` ("Env mode") — help của zmp-cli 4.0.7.
- **Mọi biến `VITE_*` đều lộ trong bundle.** Không bao giờ đặt App Secret, Checkout private key, OA token… vào client.

## 8. TypeScript

`tsconfig.json` của template blank (rút gọn các điểm quan trọng):
```json
{
  "compilerOptions": {
    "target": "es6", "module": "esnext", "moduleResolution": "node",
    "jsx": "react-jsx", "strict": true, "noEmit": true,
    "resolveJsonModule": true, "allowSyntheticDefaultImports": true, "esModuleInterop": true,
    "skipLibCheck": true, "types": ["vite/client"],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["src"]
}
```
- `src/app.ts` import `../app-config.json` → cần `resolveJsonModule`.
- `zmp-ui` (`router/index.d.ts`) đã `declare global` `Window.APP_ID: string` và `Window.APP_CONFIG` ⇒ template blank không cần `global.d.ts`; chỉ cần khai báo thêm khi dùng `window.BASE_PATH` (§5).
- **Kiểm tra kiểu:** template không cài `typescript` ⇒ trước khi chạy `npx tsc --noEmit` phải `npm i -D typescript@^5`. TypeScript 7 (tag `latest`) từ chối `"moduleResolution": "node"` với lỗi `TS5108`; nếu buộc dùng TS ≥ 6/7 thì đổi sang `"moduleResolution": "bundler"` và kiểm tra lại toàn dự án.
- `zmp-sdk` có sẵn types (`index.d.ts`); `zmp-sdk` và `zmp-sdk/apis` export cùng một bộ API (đã đối chiếu `zmp-sdk@2.54.0`). Docs trang API mới dùng `from "zmp-sdk"`.

## 9. Scripts trong `package.json`

Template blank:
```json
{
  "scripts": {
    "login": "zmp login",
    "start": "zmp start",
    "build": "vite build . --outDir www --emptyOutDir",
    "deploy": "zmp deploy"
  }
}
```
README của `zmp-vite-plugin` gợi ý thêm (`zmp-cli` là alias của `zmp`):
```json
{
  "scripts": {
    "deploy:dev": "zmp-cli deploy --existing",
    "deploy:testing": "zmp-cli deploy --existing --testing"
  }
}
```
Template **không** có script `dev`, `typecheck`, `lint`, `test` — `zmp start` là dev server. `[KHUYẾN NGHỊ]` `npm i -D typescript@^5` rồi thêm `"typecheck": "tsc --noEmit"`, chạy trước deploy.

## 10. `zmp-cli` — lệnh và tuỳ chọn

Cài: `npm install -g zmp-cli` (cần Node.js); kiểm tra `zmp --help`.

| Lệnh | Việc làm | Tuỳ chọn (help zmp-cli 4.0.7) |
|---|---|---|
| `zmp login` | Đăng nhập tài khoản **Admin/Developer** của Mini App: quét QR bằng app Zalo, hoặc dán **Access Token** lấy ở developers.zalo.me → Công cụ → API Explorer (chọn đúng Zalo App) | `--app-id <appId>`, `--token <token>` (không tương tác) |
| `zmp init` | Hỏi: *Create a new ZMP project* (chọn template, tên, thư mục) hoặc *Using ZMP to deploy only* (thêm `.env` + `app-config.json` vào web app có sẵn) | `--skipUpdate` |
| `zmp start` | Dev server (mặc định port 3000), xem trên browser | `-P, --port <n>`, `-D, --device` (Device mode), `-M, --mode <m>`, `-Z, --zalo-app`, `-nF, --no-frame`, `-ios`, `-iosH` |
| `zmp build` | Build dự án | `-M, --mode <m>` |
| `zmp deploy` | Build + upload; hỏi loại phiên bản (Development/Testing) và mô tả | `-e, --existing` (deploy thư mục đã build sẵn), `-t, --testing`, `-m, --desc <message>`, `-o, --outputDir <output>` (mặc định `www`), `-p, --passive` (không tương tác), `-M, --mode` |
| `zmp sync-config <source>` | Cập nhật danh sách tài nguyên trong `app-config.json` từ `index.html` | `-r, --root-element <selector>` (mặc định `#app`) |
| `zmp migrate` | Công cụ nâng cấp dự án cũ | — |

- `zmp create` **không tồn tại** trong zmp-cli 4.x (dùng `zmp init`).
- Ghép cờ ↔ mô tả ở trên lấy từ chuỗi help trong package (mã bị obfuscate). `[CHƯA XÁC MINH]` từng cờ — chạy `zmp <lệnh> --help` để xác nhận.
- Templates khi `zmp init`: 2 template blank (`Vite 5 + TypeScript`, `Vite 5 + JavaScript` — repo `Zalo-MiniApp/zmp-blank-templates`) + danh sách ZaUI từ `miniapp.zaloplatforms.com/static/static/templates/index.json` (zaui-uni, zaui-bistro, zaui-lucky-wheel, zaui-coffee, zaui-menu, zaui-fashion, zaui-egovernment, zaui-market, zaui-doctor). Docs `cli/init` còn nhắc chọn JS/TS, CSS preprocessor, Tailwind, Recoil — mô tả của luồng cũ; README zmp-cli 4.0.7 chỉ còn Mini App ID / Template / Name / Folder name.

## 11. VS Code Extension

- `[ZALO]` "Zalo Mini App Extension" (`marketplace.visualstudio.com/items?itemName=zalo-mini-app.zalo-mini-app`): init, start, build, deploy ngay trong VS Code; tạo dự án từ template blank (Vite 2 hoặc Vite 5, JS/TS) hoặc template ZaUI; nút `Cấu hình` để gắn Mini App ID; mục `Chẩn Đoán` gợi ý sửa dự án.
- Chế độ chạy (`/docs/MA/devtools/ext/start`): **Device** (chạy trong app Zalo thật, điện thoại không cần cùng mạng), **Simulator**, **Chrome/Edge Debugger** (breakpoint), trình duyệt mặc định, không dùng.
- Thiết lập: `Path` (mở thẳng một đường dẫn — hữu ích khi test mở từ tin nhắn/kết quả thanh toán), `Kết nối Bảo mật` (https, cần `@vitejs/plugin-basic-ssl`), hostname, port (mặc định port trống gần 3000), User Agent.
- `[ZALO]` Trên macOS không cut/copy/paste được trong Extension → dùng menu Edit > Copy.

## 12. Device mode

- `[ZALO]` Browser/simulator **chỉ xem giao diện**; các luồng cần môi trường Zalo thật (`getAccessToken`, `getPhoneNumber`, `followOA`, `openShareSheet`, `createOrder`…) chỉ hoạt động trong app Zalo → dùng Device mode (`zmp start -D` hoặc Extension → Device), quét QR bằng Zalo.
- Yêu cầu theo docs `cli/start`: Mini App ID hợp lệ, SDK mới nhất, "Vite 2.x; Webpack không tương thích". **Mâu thuẫn**: Extension và template hiện tại dùng Vite 5; `zmp-cli-core@1.1.8` đặt yêu cầu Device mode là `zmp-sdk ≥ 2.26.2-rc.0`, `zmp-ui ≥ 1.9.0`. → Ta theo template/CLI hiện tại: **Vite 5 dùng được**; Webpack thì không.
- DevTools khi chạy Device: mở `http://localhost:<PORT>` (in ra sau khi start) bằng Chrome/Chromium.
- "Kết nối trực tiếp" của Device mode (nhanh hơn) cần **`adb`** trong PATH.

## 13. Debug

- `[ZALO]` Bản Live: thêm `zDebug=true` vào deeplink, vd. `https://zalo.me/s/<MINI_APP_ID>/?zDebug=true` → icon Debug (Console, Network, Element inspector).
- `[ZALO]` Android: USB + Chrome remote debugging (`chrome://inspect`) để có Profiling, Breakpoints.
- `[ZALO]` Tài khoản **Admin/Developer** dùng được mọi API kể cả chưa được duyệt quyền → khai báo quyền trong cùng bản Testing gửi duyệt và **kiểm tra lại bằng tài khoản Zalo thường trên bản Live ngay sau publish** (bản Dev/Testing không mở được bằng tài khoản thường — §15, `permissions.md` §1).

## 14. Hạn mức & giới hạn

| Hạng mục | Giới hạn | Nguồn |
|---|---|---|
| Kích thước mỗi phiên bản | **10MB** | `[ZALO]` frequently-solved-issues; `zmp-cli-core` `SIZE_LIMIT_MB.ZIP = 10` |
| Kích thước mỗi file | **3MB** | `[ZALO]` frequently-solved-issues; `SIZE_LIMIT_MB.FILE = 3` |
| Quota deploy Development | **300 lần / tháng** (thông báo lỗi: "30-day deployment limit") | `[ZALO]`; `QUOTAS.DEVELOPMENT = 300` |
| Quota deploy Testing | **60 lần / tháng** | `[ZALO]`; `QUOTAS.TESTING = 60` |
| Native Storage | 5MB / app, tự xoá dữ liệu cũ | `storage.md` |
| LFS data files | 10MB / app, lỗi `-300` | `storage.md` |

## 15. Các loại phiên bản

| Loại | Đặc điểm | Ai mở được |
|---|---|---|
| **Development** | Mặc định khi deploy; không hiện trong Quản lý phiên bản; **bị ghi đè** mỗi lần deploy | Chỉ Admin/Developer |
| **Testing** | Được đánh số, lưu trong Quản lý phiên bản; bắt buộc có mô tả; là phiên bản duy nhất **gửi xét duyệt** được | Chỉ Admin/Developer |
| **Live** | Phiên bản đã duyệt và được Publish | Mọi người dùng |

- `[ZALO]` Tài khoản không phải Admin/Developer mở bản Development/Testing → "Trang này không tìm thấy hoặc không hợp lệ…".
- `[ZALO]` Mở link Live khi chưa có bản Live → "Ứng dụng đang trong giai đoạn phát triển, vui lòng thử lại sau!".
- Sau deploy, CLI/Extension in QR + deeplink để mở đúng phiên bản vừa deploy.

## 16. Quy trình từ đầu đến phát hành

1. `[ZALO]` Tạo **Zalo App** tại developers.zalo.me (tên, SĐT, email, danh mục, mô tả) → Cài đặt → **Kích hoạt ứng dụng**; lưu **Khoá bí mật (App Secret)** cho backend.
2. `[ZALO]` Tạo **Mini App** tại `mini.zalo.me/developers` → Quản lý ứng dụng → chọn Zalo App → Tạo Mini App → nhận **Mini App ID**. Sửa tên/mô tả/logo/banner/loại hình sở hữu/danh mục sau này phải **tạo ticket**.
3. Phát triển: `zmp login` → `zmp init` → `zmp start` / `zmp start -D`.
4. `[ZALO]` **Xin quyền** cho các API cần Zalo duyệt (Mini App Center → Quyền Mini App, hoặc ở Bước 1 khi gửi duyệt) — xem `permissions.md`.
5. `[ZALO]` **Xác thực Mini App (KYB)** — bắt buộc trước khi gửi duyệt: (A) qua OA đã xác thực (~3 ngày làm việc) hoặc (B) nộp tài liệu KYB (3–5 ngày làm việc); ngành nghề có điều kiện cần giấy phép con.
6. `zmp deploy` → chọn **Testing** + mô tả.
7. `[ZALO]` Trang quản lý → Quản lý phiên bản → Danh sách phiên bản → bản Testing → **Gửi xét duyệt** → trạng thái *Chờ xét duyệt* (SLA kiểm duyệt 3 ngày làm việc, kết quả gửi qua OA) → *Đã duyệt* → **Publish**.
8. `[ZALO]` Tiêu chí kiểm duyệt kỹ thuật/UI chính (`/docs/MA/intro/censorship-overview`): không crash/treo; chỉ xin quyền cần thiết; xử lý dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP (docs viện dẫn văn bản cũ; từ 01/01/2026 áp dụng Luật 91/2025/QH15 + Nghị định 356/2025/NĐ-CP — skill `zmp-release`); API server dùng HTTPS + SSL hợp lệ; tối đa 1 hành động chính/màn hình; vùng chạm tối thiểu 44×44pt; bottom navigation ≤ 4 tab; có phản hồi loading khi xử lý > 300ms; không đặt phần tử che menu Zalo; không điều hướng ra link ngoài khi chưa được chấp thuận.

## 17. CI/CD (deploy bằng token)

Workflow chính thống trong `Zalo-MiniApp/zaui-coffee/.github/workflows/zalo-mini-app.yml` dùng package `zmp-developer-token`:

```yaml
# deploy job (excerpt from the official zaui-coffee workflow)
- run: npm install
- run: npm install -g zmp-cli
- run: npx zmp-developer-token deploy ${{ matrix.mini-app-id }}
  env:
    NEW_ACCESS_TOKEN: ${{ secrets.ZALO_ACCESS_TOKEN }}
```
```yaml
# scheduled job: refresh the token daily and write it back to repo secrets
- run: npx zmp-developer-token login ${{ secrets.ZALO_APP_ID }} ${{ secrets.ZALO_APP_SECRET }} ${{ secrets.ZALO_REFRESH_TOKEN }} >> $GITHUB_ENV
# then store env.NEW_ACCESS_TOKEN / env.NEW_REFRESH_TOKEN into secrets ZALO_ACCESS_TOKEN / ZALO_REFRESH_TOKEN
```

- Refresh token lấy ở developers.zalo.me → API Explorer, **chọn đúng Zalo App** trước khi bấm "Lấy Access Token".
- `[ZALO]` Lỗi thường gặp "Permission denied. Please login again." → `ZALO_APP_SECRET`/`ZALO_REFRESH_TOKEN` không khớp `ZALO_APP_ID`; nhầm `MINI_APP_ID` với `ZALO_APP_ID`; biến môi trường `ZMP_TOKEN` trên runner ghi đè `.env`. Test cục bộ: `npx zmp-developer-token login <ZALO_APP_ID> <ZALO_APP_SECRET> <ZALO_REFRESH_TOKEN>` và `NEW_ACCESS_TOKEN=<TOKEN> npx zmp-developer-token deploy <MINI_APP_ID>`.
- `[KHUYẾN NGHỊ]` CI deploy bản **Development** cho nhánh tính năng sẽ ăn quota 300/tháng nhanh — giới hạn trigger. Phương án không dùng package phụ: `zmp login --app-id <id> --token <token>` rồi `zmp deploy --existing --passive` (`[CHƯA XÁC MINH]` — kiểm tra bằng `--help`).
