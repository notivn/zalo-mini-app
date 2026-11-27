#!/usr/bin/env node
// zmp-guard.mjs — Claude Code PreToolUse hook (matcher: Edit|Write).
//
// Runs BEFORE a file is written. Checks only the NEW text (Write.content / Edit.new_string)
// with the shared rule engine in .agents/scripts/zmp-rules.mjs.
//   block findings → permissionDecision "deny" (the file is never written; Claude sees the reason)
//   warn findings  → additionalContext (write proceeds; Claude is told what to double-check)
// Any internal error → allow silently: a broken hook must never break the session.

import { relative, isAbsolute, resolve, join } from "node:path";
import { pathToFileURL } from "node:url";

function out(obj) {
  process.stdout.write(JSON.stringify(obj));
  process.exit(0);
}

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (c) => (raw += c));
process.stdin.on("end", async () => {
  try {
    if (!raw.trim()) out({ suppressOutput: true });
    const payload = JSON.parse(raw);
    const ti = payload.tool_input || {};
    if (!ti.file_path) out({ suppressOutput: true });

    const projectDir = process.env.CLAUDE_PROJECT_DIR || payload.cwd || process.cwd();
    const abs = isAbsolute(ti.file_path) ? ti.file_path : resolve(projectDir, ti.file_path);
    let rel = relative(projectDir, abs).replace(/\\/g, "/");
    // Outside the project. On Windows a file on another drive yields an ABSOLUTE "relative" path.
    if (!rel || rel.startsWith("..") || isAbsolute(rel)) out({ suppressOutput: true });

    const { checkContent } = await import(
      pathToFileURL(join(projectDir, ".agents", "scripts", "zmp-rules.mjs")).href
    );

    const chunks = [];
    if (typeof ti.content === "string") chunks.push(ti.content);
    if (typeof ti.new_string === "string") chunks.push(ti.new_string);
    if (Array.isArray(ti.edits)) for (const e of ti.edits) if (e?.new_string) chunks.push(e.new_string);
    if (!chunks.length) out({ suppressOutput: true });

    const findings = checkContent(rel, chunks.join("\n"));
    if (!findings.length) out({ suppressOutput: true });

    const blocks = findings.filter((f) => f.severity === "block");
    const warns = findings.filter((f) => f.severity === "warn");
    const list = (arr) => arr.map((f) => `- (${f.id}) ${f.message}`).join("\n");

    if (blocks.length) {
      let reason = `zmp-guard CHẶN ghi \`${rel}\` — vi phạm quy chuẩn Zalo Mini App:\n${list(blocks)}`;
      if (warns.length) reason += `\n\nCảnh báo kèm theo:\n${list(warns)}`;
      reason += "\n\nSửa nội dung rồi ghi lại. Luật đầy đủ: AGENTS.md §4.";
      out({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason: reason,
        },
      });
    }

    out({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        additionalContext: `[zmp-guard] Cảnh báo cho \`${rel}\` (vẫn cho ghi, hãy kiểm tra lại):\n${list(warns)}`,
      },
    });
  } catch (e) {
    if (process.env.ZMP_GUARD_DEBUG) console.error(e);
    out({ suppressOutput: true });
  }
});
