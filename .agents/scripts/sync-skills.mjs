#!/usr/bin/env node
// sync-skills.mjs — mirror the canonical skills in .agents/skills/ into .claude/skills/.
//
// Why: Codex, Gemini CLI, Cursor, Copilot, OpenCode, Amp... read .agents/skills/,
// but Claude Code only reads .claude/skills/. Copies (not symlinks) work on Windows and in git.
//
//   node .agents/scripts/sync-skills.mjs          # copy .agents/skills/<name> → .claude/skills/<name>
//   node .agents/scripts/sync-skills.mjs --check  # exit 1 if the mirror is out of date (use in CI)
//
// Only folders that exist in .agents/skills/ are managed. Claude-only skills that live
// solely in .claude/skills/ (the zmp-* workflow skills) are never touched.

import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, statSync, existsSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(root, ".agents", "skills");
const DST = join(root, ".claude", "skills");
const check = process.argv.includes("--check");

const list = (dir) => {
  const out = [];
  (function walk(p) {
    for (const n of readdirSync(p)) {
      const fp = join(p, n);
      statSync(fp).isDirectory() ? walk(fp) : out.push(relative(dir, fp).replace(/\\/g, "/"));
    }
  })(dir);
  return out.sort();
};

let drift = 0;
for (const name of readdirSync(SRC)) {
  const src = join(SRC, name);
  if (!statSync(src).isDirectory()) continue;
  const dst = join(DST, name);
  const srcFiles = list(src);
  const dstFiles = existsSync(dst) ? list(dst) : [];

  for (const f of srcFiles) {
    const a = readFileSync(join(src, f));
    const target = join(dst, f);
    const same = existsSync(target) && Buffer.compare(a, readFileSync(target)) === 0;
    if (same) continue;
    drift++;
    if (check) console.log(`lệch: ${name}/${f}`);
    else { mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, a); console.log(`chép: ${name}/${f}`); }
  }
  for (const f of dstFiles) {
    if (srcFiles.includes(f)) continue;
    drift++;
    if (check) console.log(`thừa: .claude/skills/${name}/${f}`);
    else { rmSync(join(dst, f)); console.log(`xóa:  .claude/skills/${name}/${f}`); }
  }
}

if (check && drift) { console.log(`\n${drift} khác biệt. Chạy: node .agents/scripts/sync-skills.mjs`); process.exit(1); }
console.log(drift ? `\nĐã đồng bộ ${drift} file.` : "Skill đã đồng bộ.");
