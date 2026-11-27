#!/usr/bin/env node
// validate-kit.mjs — self-check for the kit itself (run in CI and before publishing changes).
//
//   node .agents/scripts/validate-kit.mjs
//
// Checks: skill frontmatter (Agent Skills spec), subagent frontmatter, broken relative links,
// AGENTS.md size (Codex reads up to 32 KiB), settings.json validity, rule-engine self-test.
// Exit 1 on any problem.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { checkContent } from "./zmp-rules.mjs";

const problems = [];
const fail = (msg) => problems.push(msg);

// ── Skills ──
const SKILLS = ".agents/skills";
for (const dir of readdirSync(SKILLS)) {
  const file = join(SKILLS, dir, "SKILL.md");
  if (!existsSync(file)) { fail(`${dir}: thiếu SKILL.md`); continue; }
  const text = readFileSync(file, "utf8");
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) { fail(`${file}: thiếu frontmatter`); continue; }
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1].trim();
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1] ?? "";
  if (name !== dir) fail(`${file}: name "${name}" phải trùng tên thư mục "${dir}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name ?? "")) fail(`${file}: name sai định dạng (chữ thường, số, gạch nối)`);
  if (!desc || desc.length > 1024) fail(`${file}: description rỗng hoặc > 1024 ký tự (${desc.length})`);
  // An unquoted ": " inside a plain YAML scalar breaks parsing.
  if (!/^["']/.test(desc) && /:\s/.test(desc.replace(/https?:\/\//g, ""))) fail(`${file}: description chứa ": " — YAML sẽ lỗi`);
  const extra = [...fm[1].matchAll(/^([a-z_-]+):/gm)].map((m) => m[1]).filter((k) => !["name", "description", "license", "compatibility", "metadata", "allowed-tools"].includes(k));
  if (extra.length) fail(`${file}: trường ngoài chuẩn Agent Skills: ${extra.join(", ")}`);
  if (text.split("\n").length > 500) fail(`${file}: > 500 dòng — tách sang references/`);
}

// ── Subagents ──
for (const f of readdirSync(".claude/agents")) {
  const text = readFileSync(join(".claude/agents", f), "utf8");
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  for (const key of ["name", "description", "tools"]) if (!new RegExp(`^${key}:`, "m").test(fm)) fail(`.claude/agents/${f}: thiếu "${key}"`);
  // `skills:` may be inline ("a, b") or a YAML list ("\n  - a\n  - b")
  const block = fm.match(/^skills:[ \t]*(.*)((?:\r?\n[ \t]+-[^\n]*)*)/m);
  const skills = block ? [...block[1].split(","), ...block[2].split(/\r?\n/)].map((x) => x.replace(/^\s*-\s*/, "").trim()).filter(Boolean) : [];
  for (const s of skills)
    if (!existsSync(join(SKILLS, s))) fail(`.claude/agents/${f}: skill "${s}" không tồn tại`);
}

// ── Relative links in Markdown ──
const walk = (p, out = []) => {
  for (const n of readdirSync(p)) {
    const f = join(p, n);
    if (statSync(f).isDirectory()) { if (!/(^|[\\/])(node_modules|\.git)$/.test(f) && !/\.claude[\\/]skills$/.test(f)) walk(f, out); }
    else if (f.endsWith(".md")) out.push(f);
  }
  return out;
};
for (const f of walk(".")) {
  const text = readFileSync(f, "utf8");
  for (const m of text.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
    if (/^(https?:|mailto:)/.test(m[1])) continue;
    if (!existsSync(resolve(dirname(f), m[1]))) fail(`${f}: link hỏng → ${m[1]}`);
  }
}

// ── AGENTS.md size, settings.json ──
const agentsSize = statSync("AGENTS.md").size;
if (agentsSize > 32 * 1024) fail(`AGENTS.md ${agentsSize} bytes > 32 KiB (Codex sẽ cắt bớt)`);
try { JSON.parse(readFileSync(".claude/settings.json", "utf8")); } catch (e) { fail(`.claude/settings.json không phải JSON hợp lệ: ${e.message}`); }

// ── Rule engine self-test ──
const expect = (path, code, id, severity) => {
  const hit = checkContent(path, code).find((x) => x.id === id);
  if (severity === null ? hit : hit?.severity !== severity) fail(`zmp-rules: ${path} "${code}" → mong đợi ${id}=${severity}, nhận ${hit?.severity ?? "không có"}`);
};
expect("src/pages/a.tsx", 'localStorage.setItem("k","v")', "no-web-storage", "block");
expect("src/pages/a.tsx", 'fetch("https://graph.zalo.me/v2.0/me")', "no-server-endpoint-client", "block");
expect("src/pages/a.tsx", 'window.open("https://x.vn")', "no-window-open", "block");
expect("server/src/cors.ts", 'res.setHeader("Access-Control-Allow-Origin", "*")', "no-cors-wildcard", "block");
expect("src/components/logo.tsx", '<svg xmlns="http://www.w3.org/2000/svg" />', "http-url", null);
expect("src/functions/x.ts", 'sessionStorage.getItem("a")', "no-web-storage", "block");
expect("src/pages/a.test.tsx", 'localStorage.clear()', "no-web-storage", "warn");

if (problems.length) {
  console.error(problems.map((p) => "✗ " + p).join("\n"));
  console.error(`\n${problems.length} vấn đề.`);
  process.exit(1);
}
console.log(`validate-kit: OK (${readdirSync(SKILLS).length} skill, AGENTS.md ${agentsSize} bytes).`);
