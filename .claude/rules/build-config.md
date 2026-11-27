---
paths:
  - "app-config.json"
  - "zmp-cli.json"
  - "vite.config.*"
  - "index.html"
  - "package.json"
  - "tsconfig*.json"
  - "tailwind.config.*"
  - ".env.example"
  - ".github/workflows/**"
---

# Luật cho file cấu hình & build

Tra cứu: `.agents/skills/zalo-mini-app/references/project-setup.md` (stack, Vite, router, CLI, CI/CD) và `references/app-config.md` (mọi trường của `app-config.json`).

## Bắt buộc `[ZALO]`

- `index.html` có `<div id="app"></div>` — đúng id `app`.
- `vite.config.*` dùng `zmp-vite-plugin` (`plugins: [zaloMiniApp(), react()]`). Plugin tự đặt `base: "./"`, `outDir: "www"`, `target: "es2015"` khi build và sinh `www/app-config.json`. Build **không** qua plugin → phải tự đặt `base: "./"`.
- `zmp-vite-plugin@1.1.6` chỉ hỗ trợ `vite ^4.2.0 || ^5.0.0` — **không nâng Vite 6/7**.
- `app-config.json` ở thư mục gốc, có `app.title`. Để trống `listCSS`/`listSyncJS`/`listAsyncJS` — plugin tự điền khi build.
- `selfControlLoading: true` ⇒ code phải gọi `closeLoading()`, nếu không app kẹt ở splash.
- Bật `actionBarHidden` / `statusBar: "transparent"` / `hideIOSSafeAreaBottom` ⇒ layout phải dùng `var(--zaui-safe-area-inset-*)`.
- Giới hạn gói: **≤ 10MB mỗi phiên bản, ≤ 3MB mỗi file**. Hạn mức deploy: **300 lần/tháng** (Development), **60 lần/tháng** (Testing). Kiểm tra: `npm run build && node .agents/scripts/zmp-check.mjs`.

## Secret & môi trường

- `.env` (do `zmp init` tạo, chứa `APP_ID`, `ZMP_TOKEN`) **không commit**; giữ `.env.example` với giá trị rỗng.
- Biến `VITE_*` bị nhúng vào bundle client → **không bao giờ** đặt secret vào biến `VITE_*`.
- CI/CD chính thống: `npx zmp-developer-token deploy <MINI_APP_ID>`; secret để ở GitHub Secrets; không đặt biến `ZMP_TOKEN` trên runner (ghi đè `.env`).

## Dependency

- Thêm dependency → hỏi người dùng trước, nêu dung lượng thêm vào bundle và phương án không cần thư viện.
- Không thêm thư viện chỉ chạy trên Node vào bundle client; tránh thư viện nặng (moment, lodash đầy đủ...).
- TypeScript `strict: true`; khi docs và `.d.ts` của `zmp-sdk`/`zmp-ui` mâu thuẫn → **type của phiên bản đang cài thắng**.

## Không làm

- Không bật source map production vào gói deploy (tốn dung lượng).
- Không chạy `zmp deploy` khi chưa qua `/zmp-deploy` (kiểm tra trước deploy) — quota có hạn.
