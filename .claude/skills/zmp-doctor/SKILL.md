---
name: zmp-doctor
description: Chẩn đoán sức khỏe một dự án Zalo Mini App - cấu hình bắt buộc (index.html, vite, app-config, router base), phiên bản package, kiến trúc lớp services, vi phạm nền tảng (localStorage, window.open, secret ở client...), dung lượng build. Dùng khi mới tiếp nhận một dự án, khi app trắng màn hình / lỗi lạ trên Zalo mà chạy được trên browser, hoặc định kỳ. Keywords - doctor, health check, diagnose, chẩn đoán, kiểm tra dự án, trắng màn hình, white screen.
---

# Chẩn đoán dự án Zalo Mini App

Chỉ đọc và báo cáo; chỉ sửa khi người dùng đồng ý.

## 1. Quét tự động

```bash
node .agents/scripts/zmp-check.mjs
npm ls zmp-sdk zmp-ui zmp-vite-plugin vite react typescript --depth=0
npm run typecheck          # nếu package.json có script này
```

Không có script `typecheck` hoặc không có `typescript` trong devDependencies (template chính thống không có) → **đừng chạy `npx tsc`** (npx tải nhầm gói `tsc`); ghi vào "Cảnh báo" và đề xuất cài `typescript@^5` + thêm `"typecheck": "tsc --noEmit"` (skill `zmp-scaffold` §2). Không dùng `typescript@latest` (7.x lỗi TS5108 với tsconfig template).

## 2. Đối chiếu cấu hình (`.agents/skills/zalo-mini-app/references/project-setup.md`, `app-config.md`)

| Kiểm tra | Đúng |
|---|---|
| `index.html` | có `<div id="app">` |
| `vite.config.*` | có `zmp-vite-plugin`; Vite `^4.2 || ^5` (không 6/7) |
| Router | `ZMPRouter` của zmp-ui, hoặc basename `/zapps/<APP_ID>` |
| `app-config.json` | ở gốc, có `app.title`; `selfControlLoading: true` ⇒ có `closeLoading()` trong code |
| Safe area | ẩn action bar/status bar ⇒ dùng `--zaui-safe-area-inset-*` |
| `.env` | có trong `.gitignore`; không secret trong biến `VITE_*` |
| Biến `VITE_*` | `vite.config` có `root: "./src"` ⇒ nên có `envDir` tuyệt đối (`fileURLToPath(new URL(".", import.meta.url))`); `envDir: ".."` làm `VITE_*` thành `undefined` khi `npm run build`. Kiểm: grep domain backend trong `www/assets/*.js` |
| Ảnh | được `import`, không dùng đường dẫn chuỗi |
| Phiên bản | so với bảng stack trong `project-setup.md`; `zmp-sdk` cũ hơn min SDK của API đang dùng? |

## 3. Kiến trúc (quy ước của kit)

- `zmp-sdk` chỉ import trong `src/services/zmp/`; page không gọi `fetch` trực tiếp.
- Mọi lời gọi SDK có `try/catch` và xử lý `-1403`, nhóm từ chối, `-1404`.
- API cần Zalo duyệt (`references/permissions.md`) đang được dùng → liệt kê để người dùng đối chiếu với danh sách quyền đã xin.

## 4. Triệu chứng thường gặp

Tra `.agents/skills/zalo-mini-app/references/troubleshooting.md` (Network Error/CORS, ảnh không hiện, lỗi chỉ xảy ra với user ngoài Developer/Admin, hết quota deploy, file quá lớn, ES2015, Tailwind ở Device mode...).

## 5. Báo cáo

```markdown
## Tổng quan: TỐT | CẦN SỬA | NGHIÊM TRỌNG
## Lỗi phải sửa (file:dòng → cách sửa)
## Cảnh báo
## API cần khai báo quyền với Zalo
## Đề xuất tiếp theo (skill/agent nên chạy)
```
