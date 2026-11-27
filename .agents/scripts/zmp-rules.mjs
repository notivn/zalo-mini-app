// zmp-rules.mjs — shared rule engine for the Zalo Mini App kit.
//
// Used by:
//   - .claude/hooks/zmp-guard.mjs   (Claude Code PreToolUse hook: checks content BEFORE it is written)
//   - .agents/scripts/zmp-check.mjs (CLI for any agent / CI: scans files on disk)
//
// Each rule has a severity:
//   "block" — a confirmed platform violation or a leaked secret (source: official Zalo docs)
//   "warn"  — project convention or a pattern that needs a human look
//
// Rules only look at source code (.ts/.tsx/.js/.jsx/.mjs/.cjs/.vue/.svelte).
// Docs, the kit itself (.agents/, .claude/), build output and dependencies are skipped.

export const CODE_EXT = /\.(ts|tsx|js|jsx|mjs|cjs|vue|svelte)$/i;
export const SKIP_DIR = /(^|\/)(node_modules|dist|build|www|coverage|\.git|\.agents|\.claude|\.codex|\.cursor|\.github|\.zmp|\.vite)\//i;
const TEST_FILE = /(\.|\/)(test|spec|stories)\.[jt]sx?$|(^|\/)(__tests__|__mocks__|e2e)\//i;

/**
 * server = code that runs on your backend; everything else is treated as Mini App (client) code.
 * A server-ish folder only counts when it comes BEFORE any `src/` segment:
 *   server/src/index.ts, apps/backend/x.ts, api/order.ts  → server
 *   src/functions/x.ts, src/services/api/x.ts             → client (Mini App source)
 */
export function classify(relPath) {
  const rel = relPath.replace(/\\/g, "/");
  const segs = rel.split("/").slice(0, -1).map((s) => s.toLowerCase());
  const serverIdx = segs.findIndex((s) => /^(server|backend|functions|lambda|workers?|api)$/.test(s));
  const srcIdx = segs.indexOf("src");
  const isServer = serverIdx !== -1 && (srcIdx === -1 || serverIdx < srcIdx);
  return { rel, isServer, isClient: !isServer, isTest: TEST_FILE.test(rel) };
}

export function shouldScan(relPath) {
  const rel = relPath.replace(/\\/g, "/");
  return CODE_EXT.test(rel) && !SKIP_DIR.test(rel) && !/(^|\/)vite\.config\.|(^|\/)tailwind\.config\.|(^|\/)eslint|\.d\.ts$/i.test(rel);
}

/** Remove // line comments and /* block comments *\/ so documentation text does not trigger rules. */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, p1) => p1 + " ".repeat(m.length - p1.length));
}

const R = (id, severity, scope, test, message) => ({ id, severity, scope, test, message });

// scope: "client" | "server" | "any"
export const RULES = [
  // ───────────── BLOCK: client runtime limits [ZALO] ─────────────
  R("no-web-storage", "block", "client", /\b(localStorage|sessionStorage)\b/,
    "`localStorage`/`sessionStorage` không được Zalo Mini App hỗ trợ [ZALO intro/best-practices/cache-data]. Dùng `nativeStorage` của zmp-sdk (đồng bộ, string, 5MB — cần khai báo quyền với Zalo); `setStorage/getStorage` đã deprecated. Xem skill zalo-mini-app → references/storage.md."),
  R("no-cookie", "block", "client", /document\s*\.\s*cookie/,
    "`document.cookie` không được hỗ trợ [ZALO intro/getting-started/convert-web-app-to-mini-app]. Gửi xác thực qua header `Authorization: Bearer <token>`."),
  R("no-window-open", "block", "client", /\bwindow\s*\.\s*open\s*\(/,
    "`window.open()` — mở trang web ngoài bằng `openWebview({ url })` của zmp-sdk (skill zalo-mini-app → references/api-catalog.md)."),

  // ───────────── BLOCK: secrets / server-only work in client [ZALO] ─────────────
  R("no-app-secret-client", "block", "client", /\bZALO_APP_SECRET(_KEY)?\b|\bappsecret_proof\b/i,
    "App Secret Key / `appsecret_proof` xuất hiện trong code client. Chỉ backend được giữ App Secret và tính `appsecret_proof` (skill zmp-backend-security → references/auth-flow.md)."),
  R("no-hardcoded-secret", "block", "client",
    /\b(secret_?key|private_?key|client_?secret|api_?secret|hash_?secret|vnp_HashSecret)\b\s*[:=]\s*["'`][^"'`\s]{8,}/i,
    "Secret/private key viết cứng trong code client. Mọi secret phải nằm ở backend (biến môi trường / secret manager)."),
  R("no-server-endpoint-client", "block", "client", /graph\.zalo\.me|openapi\.zalo\.me|payment-mini\.zalo\.me/i,
    "Gọi endpoint server-to-server của Zalo từ client. Các endpoint này cần App Secret/khóa riêng — phải gọi từ backend [ZALO intro/getting-started/frequently-solved-issues: \"Gọi các API Server-Server từ Mini App\"]."),
  R("no-client-mac", "block", "client", /\bcreateHmac\s*\(|crypto\.subtle\.sign\s*\(|\bHmacSHA256\b/,
    "Tính HMAC/MAC trong code client. MAC của Checkout SDK và mọi chữ ký dùng khóa bí mật phải được tạo ở server; client chỉ nhận giá trị `mac` đã tính sẵn (skill zmp-backend-security → references/checkout-sdk.md)."),

  // ───────────── BLOCK: server [ZALO] ─────────────
  R("no-cors-wildcard", "block", "server",
    /Access-Control-Allow-Origin["'`]?\s*[:,]\s*["'`]\*["'`]|\borigin\s*:\s*["'`]\*["'`]|\borigin\s*:\s*true\b/,
    "CORS đang mở cho mọi origin. Trả đúng MỘT origin khớp với request: `https://h5.zdn.vn` cho Mini App (thêm localhost khi dev), và nhớ xử lý preflight `OPTIONS` [ZALO intro/getting-started/frequently-solved-issues]. CORS không thay thế xác thực."),

  // ───────────── WARN ─────────────
  R("hardcoded-secret-server", "warn", "server",
    /\b(secret_?key|private_?key|client_?secret|api_?secret|app_?secret|hash_?secret)\b\s*[:=]\s*["'`][^"'`\s]{8,}/i,
    "Secret viết cứng trong code server. Đọc từ biến môi trường / secret manager, không commit vào repo (skill zmp-backend-security → references/security-rules.md)."),
  // XML namespaces (xmlns="http://www.w3.org/2000/svg") are identifiers, not network calls.
  R("http-url", "warn", "client", /["'`]http:\/\/(?!localhost|127\.0\.0\.1|0\.0\.0\.0|10\.|192\.168\.|www\.w3\.org\/|ns\.adobe\.com\/|purl\.org\/)[^"'`\s]+/,
    "URL `http://` trong code client. Mini App chạy trong Secure Context — chỉ gọi được `https://` có domain và SSL hợp lệ [ZALO intro/getting-started/frequently-solved-issues]."),
  R("ip-url", "warn", "client", /["'`]https?:\/\/\d{1,3}(\.\d{1,3}){3}/,
    "Gọi API bằng IP trần. Zalo yêu cầu domain + https hợp lệ [ZALO intro/getting-started/frequently-solved-issues]."),
  R("string-image-path", "warn", "client", /\bsrc\s*=\s*["'](\/(?!\/)|\.\.?\/|public\/)[^"']+\.(png|jpe?g|gif|webp|svg|avif)["']/i,
    "Ảnh dùng đường dẫn chuỗi cục bộ — sẽ không hiển thị trên Zalo. Dùng `import img from \"./img.png\"` rồi `src={img}` [ZALO intro/getting-started/frequently-solved-issues: \"Hình ảnh không hiển thị\"]."),
  R("credentials-include", "warn", "client", /credentials\s*:\s*["'`]include["'`]|withCredentials\s*:\s*true/,
    "`credentials: \"include\"`/`withCredentials` dựa vào cookie — cookie không được hỗ trợ trong Mini App. Dùng header Authorization."),
  R("target-blank", "warn", "client", /target\s*=\s*\{?\s*["'`]_blank["'`]/,
    "`target=\"_blank\"` — link ra ngoài nên mở bằng `openWebview()`."),
  R("browser-dialog", "warn", "client", /(?<![\w.$])(?:window\.)?(alert|confirm|prompt)\s*\(\s*["'`]/,
    "`alert/confirm/prompt` của trình duyệt — dùng `Modal`/`Sheet`/`useSnackbar` của zmp-ui hoặc `showToast()` để đúng giao diện Zalo [KHUYẾN NGHỊ]."),
  R("pii-log", "warn", "any", /console\.(log|info|debug|warn)\([^)]*\b(access_?token|accessToken|phone(Number)?|token|secret|mac|latitude|longitude)\b/i,
    "Có thể đang log token / số điện thoại / vị trí / MAC. Không đưa PII hay secret vào log [KHUYẾN NGHỊ + Luật 91/2025/QH15]."),
  R("third-party-login", "warn", "client", /\b(google|facebook|apple|microsoft)[-_.]?(sign-?in|o?auth|login)\b/i,
    "Dấu hiệu đăng nhập bên thứ ba. Chính sách kiểm duyệt của Zalo không chấp nhận đăng nhập Google/Facebook... trong Mini App — định danh bằng tài khoản Zalo (getAccessToken → backend) [ZALO miniapp.zaloplatforms.com/documents/zalo-mini-app-censorship-policy]. Xem skill zmp-release."),
];

/** Project-convention checks that need the file path. */
function pathRules(cls, content) {
  const out = [];
  const importsSdk = /(from\s+["']zmp-sdk(\/apis)?["']|require\(\s*["']zmp-sdk|import\(\s*["']zmp-sdk)/.test(content);
  if (cls.isClient && importsSdk && !/(^|\/)src\/services\/zmp\//.test(cls.rel) && !cls.isTest) {
    out.push({ id: "sdk-outside-wrapper", severity: "warn",
      message: "Import `zmp-sdk` ngoài `src/services/zmp/`. Quy ước của kit: mọi lời gọi SDK đi qua lớp wrapper để mock trên browser, feature-detect phiên bản và chuẩn hóa lỗi [DỰ ÁN]." });
  }
  if (cls.isClient && /(^|\/)src\/(app|main|index)\.[jt]sx?$/.test(cls.rel) && /\bauthorize\s*\(/.test(content)) {
    out.push({ id: "authorize-on-startup", severity: "warn",
      message: "Gọi `authorize()` ngay khi khởi động app. Xin quyền đúng ngữ cảnh, ngay trước hành động cần quyền [ZALO intro/request-permission]." });
  }
  if (cls.isClient && /JSON\.parse\s*\([^)]*getItem/.test(content) && !/\btry\s*\{/.test(content)) {
    out.push({ id: "unsafe-json-parse", severity: "warn",
      message: "`JSON.parse` giá trị đọc từ storage mà không có `try/catch` — dữ liệu hỏng sẽ làm crash app." });
  }
  return out;
}

/**
 * Check one chunk of source code.
 * @param {string} relPath path relative to project root
 * @param {string} content source text (whole file, or only the new text of an edit)
 * @returns {{id:string,severity:"block"|"warn",message:string,line?:number}[]}
 */
export function checkContent(relPath, content) {
  if (!shouldScan(relPath) || !content) return [];
  const cls = classify(relPath);
  const code = stripComments(content);
  const findings = [];
  for (const rule of RULES) {
    if (rule.scope === "client" && !cls.isClient) continue;
    if (rule.scope === "server" && !cls.isServer) continue;
    const m = rule.test.exec(code);
    if (!m) continue;
    // Tests and mocks may mention forbidden things on purpose: never block them.
    const severity = cls.isTest ? "warn" : rule.severity;
    const line = code.slice(0, m.index).split("\n").length;
    findings.push({ id: rule.id, severity, message: rule.message, line });
  }
  return findings.concat(pathRules(cls, code));
}
