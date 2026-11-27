#!/usr/bin/env node
// zmp-context.mjs — Claude Code SessionStart hook.
// Prints a short snapshot of the Zalo Mini App project to stdout; Claude Code adds it to context.
// Read-only, fast, never fails the session.

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const lines = [];
const readJson = (p) => { try { return JSON.parse(readFileSync(join(root, p), "utf8")); } catch { return null; } };

try {
  const pkg = readJson("package.json");
  const deps = { ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}) };
  const appConfig = readJson("app-config.json");
  const isZmp = Boolean(appConfig || deps["zmp-sdk"] || deps["zmp-ui"] || existsSync(join(root, "zmp-cli.json")));

  if (!isZmp) {
    lines.push("[zmp] Chưa thấy dự án Zalo Mini App (không có app-config.json / zmp-sdk). Khởi tạo bằng skill `zmp-scaffold` (/zmp-scaffold).");
  } else {
    lines.push("[zmp] Dự án Zalo Mini App — luật bắt buộc ở AGENTS.md; tra cứu bằng các skill zalo-mini-app / zaui-design-system / zmp-backend-security / zmp-release.");
    const ver = (n) => (deps[n] ? `${n}@${deps[n]}` : null);
    const stack = ["zmp-sdk", "zmp-ui", "react", "vite", "zmp-vite-plugin", "typescript"].map(ver).filter(Boolean);
    if (stack.length) lines.push(`[zmp] Stack: ${stack.join(", ")}`);
    if (!appConfig) lines.push("[zmp] THIẾU app-config.json ở thư mục gốc.");
    else if (appConfig.app?.selfControlLoading) lines.push("[zmp] app-config: selfControlLoading=true → phải gọi closeLoading() sau khi render, nếu không app kẹt ở splash.");

    const env = [".env", ".env.development", ".env.production"].find((f) => existsSync(join(root, f)));
    if (env) lines.push(`[zmp] Có file ${env} (không đọc nội dung — chứa cấu hình/secret).`);

    if (existsSync(join(root, "src")) && !existsSync(join(root, "src", "services", "zmp")))
      lines.push("[zmp] Chưa có src/services/zmp/ — quy ước của kit: mọi lời gọi zmp-sdk đi qua lớp wrapper này.");

    for (const out of ["dist", "www"]) {
      const dir = join(root, out);
      if (!existsSync(dir)) continue;
      let total = 0;
      (function sum(p) { for (const n of readdirSync(p)) { const fp = join(p, n); const st = statSync(fp); st.isDirectory() ? sum(fp) : (total += st.size); } })(dir);
      const mb = total / 1048576;
      lines.push(`[zmp] Bản build ${out}/: ${mb.toFixed(2)}MB / giới hạn 10MB${mb > 8 ? " — SẮP VƯỢT, chạy /zmp-perf-audit" : ""}.`);
    }
  }

  const head = (() => { try { return readFileSync(join(root, ".git", "HEAD"), "utf8").trim().replace("ref: refs/heads/", ""); } catch { return null; } })();
  if (head) lines.push(`[zmp] Git branch: ${head}`);
  lines.push("[zmp] Nhắc: API native (getAccessToken, getPhoneNumber, getLocation, camera, thanh toán...) chỉ chạy trong app Zalo thật (zmp start -D). Tài khoản Admin/Developer bỏ qua kiểm tra quyền (bản Dev/Testing chỉ họ mở được) — đối chiếu quyền đã khai báo trước khi gửi duyệt, test lại bằng tài khoản Zalo thường ngay sau publish.");
  process.stdout.write(lines.join("\n") + "\n");
} catch {
  // never block the session
}
process.exit(0);
