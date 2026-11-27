---
name: zmp-security-audit
description: Kiểm toán bảo mật toàn diện một dự án Zalo Mini App (client + backend) - secret lọt vào bundle, xác thực danh tính, token số điện thoại/vị trí, MAC thanh toán và callback, chữ ký webhook, CORS, log PII, lưu trữ và xóa dữ liệu cá nhân. Chỉ đọc, trả báo cáo theo mức nghiêm trọng. Dùng trước khi phát hành hoặc sau khi thay đổi xác thực / thanh toán / dữ liệu cá nhân. Keywords - security audit, kiểm toán bảo mật, secret leak, MAC, webhook signature, PII.
---

# Kiểm toán bảo mật

Nếu có subagent `zmp-security-auditor` thì giao việc (kèm phạm vi người dùng nêu); nếu không, tự làm theo `.claude/agents/zmp-security-auditor.md`.

Phạm vi mặc định: toàn dự án. Chuẩn đối chiếu: `.agents/skills/zmp-backend-security/references/security-rules.md`.

## Bước nhanh (luôn chạy)

```bash
node .agents/scripts/zmp-check.mjs
```

Rồi chạy các lệnh trong mục "Lệnh audit nhanh" của `security-rules.md`. Có `www/` (bản build) → grep thêm secret trong bundle.

## Bước sâu

Đi lần lượt các nhóm A–F của `security-rules.md` (bí mật & ranh giới tin cậy · phiên & transport · thanh toán · webhook · dữ liệu cá nhân · lạm dụng & vận hành), mỗi mục ghi ĐẠT / LỖI (file:dòng) / KHÔNG ÁP DỤNG / KHÔNG KIỂM ĐƯỢC.

## Kết quả

Báo cáo theo định dạng trong `.claude/agents/zmp-security-auditor.md`. Kết luận rõ: **có nên phát hành không**. Không tự sửa; đề xuất giao `zmp-backend-expert` / `zmp-api-expert` sửa sau khi người dùng đồng ý.
