#!/usr/bin/env node
// zmp-check.mjs — scan a Zalo Mini App project for platform violations.
//
// Usage (from the project root):
//   node .agents/scripts/zmp-check.mjs            # scan the whole project
//   node .agents/scripts/zmp-check.mjs src/pages  # scan selected paths
//   node .agents/scripts/zmp-check.mjs --json     # machine-readable output
//
// Exit code: 1 if any "block" finding, otherwise 0. Safe to run in CI.
// Also checks the build output size limits when dist/ (or www/) exists.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { checkContent, shouldScan, SKIP_DIR } from "./zmp-rules.mjs";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const root = process.cwd();
const targets = args.filter((a) => !a.startsWith("--"));
const starts = targets.length ? targets.map((t) => resolve(root, t)) : [root];

const MB = 1024 * 1024;
const LIMIT_TOTAL = 10 * MB; // [ZALO] 10MB per Mini App version
const LIMIT_FILE = 3 * MB;   // [ZALO] 3MB per file

function* walk(p) {
  let st;
  try { st = statSync(p); } catch { return; }
  if (st.isFile()) { yield p; return; }
  const rel = relative(root, p).replace(/\\/g, "/") + "/";
  if (rel !== "/" && SKIP_DIR.test(rel)) return;
  for (const name of readdirSync(p)) yield* walk(join(p, name));
}

const findings = [];
for (const start of starts) {
  for (const file of walk(start)) {
    const rel = relative(root, file).replace(/\\/g, "/");
    if (!shouldScan(rel)) continue;
    let text;
    try { text = readFileSync(file, "utf8"); } catch { continue; }
    for (const f of checkContent(rel, text)) findings.push({ file: rel, ...f });
  }
}

// ── Build size check (only when a build output exists) ──
const sizeReport = [];
// Only when scanning the whole project: a path-scoped run (e.g. `zmp-check src`) must not
// report a possibly stale build. Run `npm run build` first for an up-to-date size.
for (const out of targets.length ? [] : ["dist", "www"]) {
  const dir = join(root, out);
  if (!existsSync(dir)) continue;
  let total = 0;
  const files = [];
  (function sum(p) {
    for (const name of readdirSync(p)) {
      const fp = join(p, name);
      const st = statSync(fp);
      if (st.isDirectory()) sum(fp);
      else { total += st.size; files.push({ file: relative(root, fp).replace(/\\/g, "/"), size: st.size }); }
    }
  })(dir);
  files.sort((a, b) => b.size - a.size);
  sizeReport.push({ dir: out, total, top: files.slice(0, 5) });
  if (total > LIMIT_TOTAL) findings.push({ file: out + "/", severity: "block", id: "bundle-too-large",
    message: `Bản build ${(total / MB).toFixed(2)}MB > 10MB — zmp deploy sẽ báo "The file size is too large." [ZALO]` });
  for (const f of files) if (f.size > LIMIT_FILE) findings.push({ file: f.file, severity: "block", id: "file-too-large",
    message: `File ${(f.size / MB).toFixed(2)}MB > 3MB mỗi file [ZALO]` });
}

const blocks = findings.filter((f) => f.severity === "block");
if (asJson) {
  console.log(JSON.stringify({ findings, sizeReport }, null, 2));
} else {
  if (!findings.length) console.log("zmp-check: không phát hiện vi phạm.");
  for (const f of findings) {
    const tag = f.severity === "block" ? "CHẶN " : "CẢNH BÁO";
    console.log(`[${tag}] ${f.file}${f.line ? ":" + f.line : ""}  (${f.id})\n         ${f.message}`);
  }
  for (const s of sizeReport) {
    console.log(`\nKích thước ${s.dir}/: ${(s.total / MB).toFixed(2)}MB / 10MB`);
    for (const t of s.top) console.log(`  ${(t.size / 1024).toFixed(0).padStart(7)} KB  ${t.file}`);
  }
  console.log(`\nTổng: ${blocks.length} lỗi chặn, ${findings.length - blocks.length} cảnh báo.`);
}
process.exit(blocks.length ? 1 : 0);
