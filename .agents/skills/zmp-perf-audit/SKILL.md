---
name: zmp-perf-audit
description: Kiểm toán dung lượng gói và hiệu năng Zalo Mini App - đo bản build so với giới hạn 10MB mỗi phiên bản và 3MB mỗi file, dependency nặng, ảnh, code splitting, cold start, re-render. Chỉ đọc, trả danh sách tối ưu xếp theo lợi ích/công sức. Dùng trước khi deploy, khi deploy báo file quá lớn, hoặc app chậm/giật. Keywords - bundle size, performance, file size is too large, chậm, dung lượng, tối ưu.
---

# Kiểm toán hiệu năng & dung lượng

Nếu có subagent `zmp-perf-auditor` thì giao việc (kèm trọng tâm người dùng nêu: bundle / runtime / ảnh); nếu không, tự làm theo `.claude/agents/zmp-perf-auditor.md`.

## Đo

```bash
npm run build                          # template chuẩn xuất ra www/
node .agents/scripts/zmp-check.mjs     # tổng dung lượng + 5 file lớn nhất + lỗi vượt 10MB/3MB
```

Giới hạn `[ZALO]`: 10MB mỗi phiên bản, 3MB mỗi file. Vượt thì deploy báo *"The file size is too large."* — cách xử lý: `.agents/skills/zalo-mini-app/references/troubleshooting.md`.

## Phân tích

Dependency nặng/trùng · import cả gói · ảnh chưa nén, chưa đặt kích thước · font tự host · thiếu `React.lazy` cho route · request tuần tự/lặp · danh sách dài không virtualize · re-render do store/context rộng · việc nặng trước render đầu · `closeLoading()` gọi muộn.

## Kết quả

Bảng đề xuất theo định dạng trong `.claude/agents/zmp-perf-auditor.md`, ghi rõ cách ước tính số KB. Không tự sửa khi người dùng chưa đồng ý.
