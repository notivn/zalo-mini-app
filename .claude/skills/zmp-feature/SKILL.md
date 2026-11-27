---
name: zmp-feature
description: Quy trình triển khai trọn vẹn một tính năng Zalo Mini App qua 5 giai đoạn có kiểm chứng - thiết kế, tầng SDK và dữ liệu, giao diện ZaUI, kiểm toán bảo mật, kiểm chứng cuối. Dùng khi người dùng yêu cầu làm một tính năng mới có nhiều màn hình hoặc đụng tới API Zalo, backend, quyền, thanh toán. Keywords - implement feature, build feature, làm tính năng, thêm chức năng, end-to-end.
---

# Triển khai một tính năng Zalo Mini App

Năm giai đoạn, **không nhảy cóc**. Mỗi giai đoạn có tiêu chí qua cửa.
Nếu công cụ của bạn có subagent (Claude Code: `.claude/agents/`), giao việc cho subagent được nêu; nếu không, tự làm theo hướng dẫn trong file agent tương ứng.

## 1. Thiết kế — `zmp-architect`

Kết quả: màn hình & route, API zmp-sdk (min SDK, quyền), API backend, lưu trữ, rủi ro chính sách, các bước, định nghĩa xong.
Qua cửa: không mâu thuẫn `AGENTS.md`; rủi ro chính sách Zalo (Checkout khi có giá + mua, xin quyền đúng ngữ cảnh, không link ngoài/đăng nhập bên thứ ba) đã có cách xử lý. Ghi kế hoạch vào danh sách việc.

## 2. Tầng SDK & dữ liệu — `zmp-api-expert` (+ `zmp-backend-expert` nếu có server)

- Wrapper mới trong `src/services/zmp/`; gọi backend qua `src/services/api/`. Dự án chưa có `src/services/zmp/errors.ts` / `src/services/api/client.ts` → tạo trước theo mẫu ở skill `zmp-scaffold` §3.
- Server: định danh qua `graph.zalo.me`, đổi token số điện thoại/vị trí, MAC thanh toán — chỉ ở backend. Tính năng cần những việc này mà dự án chưa có backend → dừng, báo người dùng (không có cách làm hợp lệ chỉ ở client).

Qua cửa:
- [ ] Không import `zmp-sdk` ngoài `src/services/zmp/`
- [ ] Mọi lời gọi SDK có `try/catch` + xử lý `-1403` / nhóm từ chối / `-1404`
- [ ] `zmp-sdk` đã cài ≥ min SDK của mọi API dùng; API cần Zalo bản mới có fallback cho `-1404` (LFS: `isSupportLFS()`)
- [ ] `npm run typecheck` sạch

## 3. Giao diện — `zaui-designer`

Qua cửa:
- [ ] Component `zmp-ui`, token, không magic number
- [ ] Đủ loading / empty / error / offline
- [ ] Luồng xin quyền có màn hình giải thích, từ chối vẫn dùng được
- [ ] Route đăng ký; vào thẳng bằng deep link vẫn nạp đủ dữ liệu
- [ ] Không có gì dưới vùng menu Zalo góc trên phải; vùng chạm ≥ 44pt

## 4. Bảo mật — `zmp-security-auditor`

Bắt buộc khi đụng xác thực / thanh toán / dữ liệu cá nhân / webhook / eKYC. Mọi phát hiện NGHIÊM TRỌNG và CAO phải sửa xong mới sang bước 5.
Thu thập dữ liệu cá nhân mới → cập nhật chính sách quyền riêng tư (skill `zmp-release` → `pdpd-compliance.md`).

## 5. Kiểm chứng cuối

```bash
npm run typecheck   # = tsc --noEmit; thiếu script/typescript → zmp-doctor §1
npm run lint      # nếu dự án có
npm test          # nếu dự án có
npm run build
node .agents/scripts/zmp-check.mjs
```

## Báo cáo kết thúc

```markdown
## Đã làm
## File thay đổi (file → việc)
## Kiểm chứng đã chạy (lệnh → kết quả)
## Quyền cần khai báo với Zalo (nếu có)
## CẦN NGƯỜI DÙNG TEST TRÊN MÁY THẬT
<Device mode / bản Testing (tài khoản Developer/Admin): API native, luồng xin quyền, bàn phím iOS/Android, safe area, deep link, thanh toán sandbox>
<Sau publish, tài khoản Zalo thường: mọi API cần Zalo duyệt — bắt `-1403`>
## Giả định & việc còn lại
```

Không báo "đã test" cho thứ chỉ chạy được trong app Zalo.
