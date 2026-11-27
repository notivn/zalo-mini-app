---
name: zmp-review-check
description: Rà soát toàn diện trước khi gửi duyệt Zalo Mini App - chạy kiểm tra kỹ thuật, mô phỏng đội kiểm duyệt Zalo theo chính sách kiểm duyệt và Design Guidelines, kiểm tra quyền cần khai báo, thông tin doanh nghiệp, chính sách quyền riêng tư, KYB. Trả phán quyết ĐẠT/TỪ CHỐI kèm việc phải sửa. Dùng trước mỗi lần gửi duyệt, hoặc khi app bị từ chối. Keywords - review, submit, gửi duyệt, xét duyệt, kiểm duyệt, bị từ chối, rejected, censorship.
---

# Rà soát trước khi gửi duyệt

Quota deploy bản Testing có hạn (60 lần/tháng) và mỗi vòng duyệt mất thời gian — rà kỹ ở đây rẻ hơn bị từ chối.

## Bước 1 — Kỹ thuật (chặn cứng)

```bash
npm run typecheck   # = tsc --noEmit; thiếu script/typescript → zmp-doctor §1
npm run build
node .agents/scripts/zmp-check.mjs
```

Còn lỗi chặn → dừng, báo người dùng sửa trước.

## Bước 2 — Mô phỏng kiểm duyệt

Nếu có subagent `zmp-review-simulator` thì giao việc; nếu không, tự đi checklist `.agents/skills/zmp-release/references/review-checklist.md` (A–I) theo hướng dẫn trong `.claude/agents/zmp-review-simulator.md`.

## Bước 3 — Quyền cần khai báo

Liệt kê mọi API đang dùng thuộc danh sách cần Zalo duyệt (`.agents/skills/zalo-mini-app/references/permissions.md` §4) → đối chiếu với danh sách quyền người dùng đã/sẽ khai báo; mỗi quyền cần lý do + ảnh chụp luồng.

## Bước 4 — Hồ sơ ngoài code (hỏi người dùng)

KYB đã xác thực · tên/logo/mô tả listing · thông tin doanh nghiệp, số phiên bản, kênh khiếu nại hiển thị trong app · chính sách quyền riêng tư + điều khoản khớp dữ liệu thực thu · đã chạy bản Testing trên máy thật iOS + Android (tài khoản Developer/Admin — chỉ tài khoản này mở được bản Testing) và lên kế hoạch test lại bằng **tài khoản Zalo thường** ngay sau publish (Admin/Developer bỏ qua kiểm tra quyền, nên `-1403` chỉ lộ ra trên bản Live — `publish-flow.md` §3, §5).

## Kết quả

Phán quyết **ĐẠT / TỪ CHỐI** theo định dạng của `zmp-review-simulator`, kèm danh sách việc phải làm trước khi gửi. Hướng dẫn gửi duyệt/publish: `.agents/skills/zmp-release/references/publish-flow.md`.
