# Zalo Mini App — bộ skill cho AI agent

[![kit-check](https://github.com/notivn/zalo-mini-app/actions/workflows/kit-check.yml/badge.svg)](https://github.com/notivn/zalo-mini-app/actions/workflows/kit-check.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Bộ quy chuẩn và tài liệu tra cứu giúp AI coding agent (Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode, Amp, Windsurf...) xây dựng Zalo Mini App **đúng nền tảng, an toàn dữ liệu và qua được vòng duyệt của Zalo**. Nội dung được kiểm chứng với tài liệu chính thống ngày 2026-11-27 — xem [`.agents/SOURCES.md`](.agents/SOURCES.md).

## Có gì bên trong

```
AGENTS.md                      Hợp đồng chung cho mọi agent: runtime, stack, 16 luật bắt buộc, quyền, UI, kiểm duyệt, pháp lý
CLAUDE.md                      @AGENTS.md + ghi chú riêng Claude Code (hook, subagent, quyền công cụ)
.agents/
  skills/                      Skill theo chuẩn Agent Skills (bản gốc)
    zalo-mini-app/             Runtime, setup, app-config, CLI, storage, entry point, catalog API zmp-sdk, quyền, mã lỗi, sự cố
    zaui-design-system/        Component zmp-ui (theo .d.ts), token, safe area, Design Guidelines
    zmp-backend-security/      Xác thực, đổi token SĐT/vị trí, Checkout SDK, Open API & webhook, Journey Message, eKYC, 30 luật bảo mật
    zmp-release/               Checklist duyệt, quy trình phát hành, Luật 91/2025 + NĐ 356/2025 + NĐ 330/2026
    zmp-scaffold, zmp-doctor, zmp-feature, zmp-screen, zmp-api, zmp-permission,
    zmp-security-audit, zmp-perf-audit, zmp-review-check, zmp-deploy     Skill quy trình
  scripts/
    zmp-check.mjs              Quét vi phạm nền tảng + dung lượng build (dùng cho mọi agent và CI)
    zmp-rules.mjs              Bộ luật dùng chung cho zmp-check và hook Claude Code
    sync-skills.mjs            Chép .agents/skills → .claude/skills (--check để kiểm tra lệch)
    validate-kit.mjs           Tự kiểm bộ kit (dùng trong CI .github/workflows/kit-check.yml)
  SOURCES.md                   Nguồn, độ phủ, các chỗ đã sửa, khoảng trống
.claude/
  settings.json                Quyền công cụ + hook
  hooks/zmp-guard.mjs          Chặn ghi file vi phạm (localStorage, secret ở client, window.open, CORS *...)
  hooks/zmp-context.mjs        Nạp trạng thái dự án khi mở phiên
  agents/                      7 subagent: architect, api-expert, zaui-designer, backend-expert, security/perf auditor, review-simulator
  rules/                       Luật theo phạm vi file: services, UI, backend, cấu hình build
  skills/                      Bản sao của .agents/skills (Claude Code chỉ đọc ở đây)
```

## Cài vào dự án Zalo Mini App

Chép các mục sau vào **thư mục gốc** của dự án (giữ nguyên đường dẫn):

```
AGENTS.md  CLAUDE.md  .agents/  .claude/
```

Dự án đã có `AGENTS.md`/`CLAUDE.md` riêng → gộp nội dung, giữ dòng `@AGENTS.md` ở đầu `CLAUDE.md`. Đã có `.claude/settings.json` → gộp `permissions` và `hooks`.

Yêu cầu: Node.js (≥ 18) trong PATH để chạy script và hook. Dự án cần `typescript@^5` (template chính thống không cài sẵn; TypeScript 7 không chạy với tsconfig của template) — skill `zmp-scaffold` hướng dẫn thêm script `typecheck`.

Không chép `.claude/settings.local.json` và `.claude/scheduled_tasks.lock` (file riêng của từng máy — đã có trong `.gitignore` của kit).

### Theo từng công cụ

| Công cụ | Đọc hướng dẫn | Đọc skill |
|---|---|---|
| Claude Code | `CLAUDE.md` (import `AGENTS.md`) | `.claude/skills/` |
| Codex | `AGENTS.md` | `.agents/skills/` |
| Cursor / Copilot / OpenCode / Amp / Windsurf | `AGENTS.md` | `.agents/skills/` (một số công cụ đọc cả `.claude/skills/` → có thể thấy skill hai lần, không ảnh hưởng nội dung) |
| Gemini CLI | thêm `.gemini/settings.json`: `{"context":{"fileName":["AGENTS.md","GEMINI.md"]}}` | `.agents/skills/` |

## Dùng hằng ngày

```bash
node .agents/scripts/zmp-check.mjs          # trước khi commit / trong CI (exit 1 nếu có lỗi chặn)
node .agents/scripts/sync-skills.mjs        # sau khi sửa bất kỳ file nào trong .agents/skills
node .agents/scripts/sync-skills.mjs --check
```

Trong Claude Code: `/zmp-scaffold`, `/zmp-feature <mô tả>`, `/zmp-screen <màn hình>`, `/zmp-api <API>`, `/zmp-permission <quyền>`, `/zmp-doctor`, `/zmp-security-audit`, `/zmp-perf-audit`, `/zmp-review-check`, `/zmp-deploy`.

## Bảo trì

- Sửa skill ở `.agents/skills/`, **không** sửa `.claude/skills/`, rồi chạy `sync-skills.mjs`.
- Trước khi commit thay đổi của kit: `node .agents/scripts/validate-kit.mjs` (frontmatter skill/subagent, link hỏng, dung lượng `AGENTS.md`, tự kiểm bộ luật). CI `.github/workflows/kit-check.yml` chạy lệnh này cùng `sync-skills.mjs --check` cho mỗi push/PR.
- Sửa luật quét tự động ở `.agents/scripts/zmp-rules.mjs` (hook và CLI dùng chung).
- Rà lại khi `zmp-sdk`/`zmp-ui` lên phiên bản minor mới, khi Zalo đổi chính sách kiểm duyệt, hoặc khi luật dữ liệu cá nhân thay đổi — quy tắc ở `.agents/SOURCES.md` §6.
- Nội dung pháp lý chỉ để tham khảo, không thay tư vấn luật sư.

## Giấy phép

[MIT](LICENSE) — miễn phí cho mọi người: dùng, sửa, chia sẻ, kể cả cho dự án thương mại; chỉ cần giữ lại thông báo bản quyền trong file `LICENSE`.

Giấy phép áp dụng cho nội dung của bộ kit. "Zalo", "Zalo Mini App", `zmp-sdk`, `zmp-ui`, tài liệu và chính sách trích dẫn thuộc về chủ sở hữu tương ứng; bộ kit là dự án cộng đồng, không phải sản phẩm chính thức của Zalo.
