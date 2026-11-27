---
name: zmp-screen
description: Dựng một màn hình (page) mới cho Zalo Mini App bằng ZaUI - chọn component zmp-ui, token, route, đủ 4 trạng thái loading/empty/error/offline, chữ tiếng Việt chuẩn, đúng Design Guidelines của Zalo. Dùng khi người dùng muốn thêm/sửa một trang, màn hình, form, danh sách, trang chi tiết. Keywords - new page, screen, UI, giao diện, màn hình, trang, form, list.
---

# Dựng màn hình mới

Nếu có subagent `zaui-designer` thì giao việc; nếu không, làm theo các bước dưới.

## 1. Nạp chuẩn & khảo sát

- `.agents/skills/zaui-design-system/SKILL.md` → `references/components.md` (props theo package), `references/tokens.md`, `references/design-guidelines.md`.
- Đọc 1–2 trang có sẵn trong `src/pages/` và file router (template chính thống: `<Route>` nằm trong `src/components/layout.tsx`; `src/app.ts` chỉ mount) để giữ nhất quán.
- Xem `app-config.json` (header native hay tự dựng, statusBar, safe area).

## 2. Thiết kế nhanh trước khi code

Ghi ra: mục đích màn hình · dữ liệu cần + nguồn (API nào) · **một** hành động chính · trạng thái loading/empty/error/offline trông thế nào · màn hình có vào thẳng bằng deep link không · có cần quyền không.

## 3. Code

- `src/pages/<name>.tsx` (+ component con trong `src/components/` hoặc `src/features/<domain>/`).
- Dữ liệu qua `src/services/api/`, SDK qua `src/services/zmp/` — page không import `zmp-sdk`, không `fetch` trực tiếp.
- Component `zmp-ui`; tên đúng theo package (`Sheet.Actions`, `Select.OtpGroup`); overlay controlled.
- Header fixed ⇒ chừa padding-top; safe area dùng `--zaui-safe-area-inset-*`.
- Chuỗi tiếng Việt trong `src/i18n/` (hoặc hằng số), nút là động từ.
- Đăng ký route; tham số deep link đọc qua wrapper `getRouteParams()` (giá trị là string).

## 4. Kiểm chứng

```bash
npm run typecheck   # = tsc --noEmit; thiếu script/typescript → zmp-doctor §1
node .agents/scripts/zmp-check.mjs src
```

Checklist: [ ] 4 trạng thái · [ ] vùng chạm ≥ 44pt · [ ] không có gì dưới menu Zalo góc trên phải · [ ] ≤ 1 hành động chính · [ ] ảnh được import · [ ] loading khi xử lý > 300ms.

Báo cáo kèm danh sách cần xem trên máy thật (Device mode): bàn phím che input (Android), safe area, dark mode nếu bật.
