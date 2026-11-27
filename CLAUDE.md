@AGENTS.md

# Ghi chú riêng cho Claude Code

`AGENTS.md` (import ở trên) là hợp đồng chung cho mọi agent. Phần dưới đây chỉ nói những gì riêng của Claude Code.

## Hook đang bật (`.claude/settings.json`)

- **`zmp-guard`** (PreToolUse `Edit|Write`): quét phần nội dung sắp ghi vào file code bằng `.agents/scripts/zmp-rules.mjs`.
  Vi phạm chắc chắn (localStorage/cookie, `window.open`, secret hoặc HMAC ở client, gọi `graph.zalo.me`/`openapi.zalo.me` từ client, CORS `*` ở server) → **bị chặn ghi**; đọc lý do, sửa nội dung, ghi lại. Cảnh báo → vẫn ghi, nhưng phải xem lại.
  Đừng tìm cách lách hook (đổi tên biến, tách chuỗi...). Nếu là báo nhầm, nói với người dùng và đề xuất sửa rule.
- **`zmp-context`** (SessionStart): nạp nhanh trạng thái dự án (stack, app-config, dung lượng build).
- Hook cần `node` trong PATH — dự án Zalo Mini App luôn có sẵn.

## Skill & subagent

- Skill tra cứu và skill quy trình nằm ở `.claude/skills/` — đây là **bản sao** của `.agents/skills/`. Sửa ở `.agents/skills/` rồi chạy `node .agents/scripts/sync-skills.mjs`; không sửa trực tiếp `.claude/skills/`.
- Gọi quy trình bằng slash: `/zmp-scaffold`, `/zmp-feature`, `/zmp-screen`, `/zmp-api`, `/zmp-permission`, `/zmp-doctor`, `/zmp-security-audit`, `/zmp-perf-audit`, `/zmp-review-check`, `/zmp-deploy`.
- Subagent trong `.claude/agents/`:

| Subagent | Giao khi | Ghi file? |
|---|---|---|
| `zmp-architect` | thiết kế tính năng, chia bước, ranh giới client/server | không |
| `zmp-api-expert` | viết wrapper `zmp-sdk` trong `src/services/zmp/` | có |
| `zaui-designer` | dựng/sửa màn hình ZaUI | có |
| `zmp-backend-expert` | xác thực, đổi token, Checkout SDK, webhook, eKYC, Journey Message | có |
| `zmp-security-auditor` | kiểm toán bảo mật & dữ liệu cá nhân | không |
| `zmp-perf-auditor` | dung lượng gói, hiệu năng | không |
| `zmp-review-simulator` | mô phỏng đội kiểm duyệt Zalo trước khi gửi duyệt | không |

- Việc nhiều bước → lập danh sách việc và cập nhật tiến độ; giao subagent khi việc độc lập hoặc cần góc nhìn kiểm toán không bị ảnh hưởng bởi code vừa viết.

## Quyền công cụ

- `zmp deploy`, `zmp login`, `npm install`, `git commit`, `git push` luôn hỏi người dùng trước (`ask`).
- Đọc `.env`, `.env.local`, `.env.*.local`, `.env.{development,production,staging,test}`, `*.pem`, `*.key`, `secrets/**` bị chặn — cần giá trị cấu hình thì hỏi người dùng, đừng tìm cách đọc gián tiếp (kể cả `cat` qua Bash). `.env.example` (không chứa giá trị thật) đọc/sửa bình thường.
- `npm run deploy` / `npm run login` của template chính là `zmp deploy` / `zmp login` → cũng luôn hỏi trước. `zmp init`, `npm ci`, `npx zmp-developer-token` cũng hỏi trước.
- Hook `zmp-guard` chỉ soát công cụ Edit/Write; file tạo bằng Bash (heredoc, `cp`...) không qua hook → luôn chạy `node .agents/scripts/zmp-check.mjs` trước khi báo xong.
- WebFetch được phép sẵn cho `docs.zaloplatforms.com`, `miniapp.zaloplatforms.com`, npm, GitHub — dùng để kiểm chứng khi skill thiếu hoặc nghi ngờ đã cũ.
