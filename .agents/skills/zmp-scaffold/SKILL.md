---
name: zmp-scaffold
description: Khởi tạo dự án Zalo Mini App mới đúng chuẩn - từ template chính thống Zalo-MiniApp/zmp-blank-templates (Vite 5 + React 18 + TypeScript + zmp-ui + zmp-sdk + Tailwind), thêm lớp src/services/zmp và src/services/api, .env.example, script kiểm tra. Dùng khi người dùng muốn tạo mới / bắt đầu / scaffold / init một Zalo Mini App, hoặc đưa một web app có sẵn lên Zalo Mini App. Keywords - zmp init, create mini app, new project, scaffold, template, khởi tạo, tạo dự án.
---

# Khởi tạo dự án Zalo Mini App

Tham chiếu: `.agents/skills/zalo-mini-app/references/project-setup.md` (§2 stack, §3 cây thư mục, §4 Vite, §5 router, §7 biến môi trường, §10 CLI, §16 quy trình đến phát hành) và `references/app-config.md`.

## 0. Kiểm tra hiện trạng

- Thư mục có sẵn `package.json`/`app-config.json`? → Không ghi đè. Hỏi người dùng: nâng cấp dự án hiện có (chạy `/zmp-doctor`) hay tạo thư mục con mới.
- Có sẵn web app React/Vite muốn chuyển lên Mini App? → `project-setup.md` §4 (đoạn "Dự án **không** dùng plugin (convert web app)") + §10 (`zmp init` chế độ *Using ZMP to deploy only*) + `app-config.md` §4.2.
- Hỏi (nếu chưa có): **tên app**, **Mini App ID** (có thể bổ sung sau), cần **backend** riêng không (bắt buộc nếu có định danh người dùng, số điện thoại, thanh toán, Open API).
- Mini App ID lấy ở đâu `[ZALO]`: tạo Zalo App tại `developers.zalo.me` → tạo Mini App tại `mini.zalo.me/developers` → nhận **Mini App ID** (`project-setup.md` §16 bước 1–2). Đừng nhầm với **Zalo App ID** (ID của Zalo App chứa Mini App) — nhầm hai ID là nguyên nhân hay gặp của lỗi deploy CI.

## 1. Tạo khung từ template chính thống

Cách A — người dùng tự chạy (cần quét QR, tương tác):
```bash
npm install -g zmp-cli
zmp login          # quét QR bằng app Zalo của tài khoản Admin/Developer
zmp init           # chọn template "Vite 5 + TypeScript" (blank) hoặc một ZaUI template
```

Cách B — không tương tác (agent chạy được, **hỏi người dùng trước khi tải về**):
```bash
git clone --depth 1 --branch vite-5-typescript https://github.com/Zalo-MiniApp/zmp-blank-templates.git <app-dir>
rm -rf <app-dir>/.git    # rồi `git init` lại nếu người dùng muốn
```
- Kit này (`AGENTS.md`, `CLAUDE.md`, `.agents/`, `.claude/`) phải nằm ở **gốc dự án app** — mọi lệnh `node .agents/scripts/...` chạy từ đó. Clone vào thư mục con → chép kit vào `<app-dir>`. Kit đã nằm sẵn ở thư mục hiện tại (thư mục chưa có `package.json`) → clone vào thư mục tạm rồi chép nội dung template (trừ `.git`) ra gốc, không ghi đè file của kit.
- `.env` (do `zmp init` tạo; Cách B thì tự tạo) chứa `APP_ID=<Mini App ID>` cho `zmp-cli` (`project-setup.md` §7). Chỉ tạo khi người dùng cung cấp `APP_ID` — không tự bịa.

## 2. Cài dependency (hỏi trước)

Template chỉ có script `login`/`start`/`build`/`deploy` — **không có** `dev`, `typecheck`, `lint`, và **không có `typescript`** trong devDependencies. Vì vậy:

- **Không chạy `npx tsc` khi chưa cài `typescript`**: npx sẽ tải gói npm tên `tsc` (không phải TypeScript compiler).
- **Không dùng `typescript@latest`**: bản 7.x báo lỗi TS5108 với `moduleResolution: "node"` của tsconfig template; `typescript@5.9` chạy sạch (đã kiểm với template `vite-5-typescript`, 2026-11-27).

Báo người dùng lệnh sẽ chạy và lý do, **chờ đồng ý** rồi mới chạy (luật `[DỰ ÁN]` không tự thêm dependency):
```bash
npm install
npm install -D typescript@^5
```
`[KHUYẾN NGHỊ]` Lockfile của template có thể ghim `zmp-sdk` cũ hơn bản kit đã kiểm chứng (`AGENTS.md` đầu file). Cần API có min SDK cao hơn → hỏi người dùng rồi `npm install zmp-sdk@<bản>`; kiểm bằng `npm ls zmp-sdk`.

## 3. Áp chuẩn của kit (giữ nguyên cấu trúc template, chỉ thêm)

```
src/services/zmp/errors.ts   # classifyZmpError — chép mẫu error-codes.md §9
src/services/zmp/system.ts   # getSystemInfo wrapper (xem mẫu dưới)
src/services/zmp/auth.ts     # zaloAccessToken / requestPhoneToken — mẫu auth-flow.md §2
src/services/api/client.ts   # fetch https + Authorization header, timeout, ApiError, tự đăng nhập (mẫu dưới)
src/features/                # nhóm theo domain khi app lớn dần
src/i18n/vi.ts               # chuỗi hiển thị tiếng Việt
.env.example                 # APP_ID=, VITE_API_BASE_URL=  (giá trị rỗng; KHÔNG ghi ZMP_TOKEN thật)
```

- `package.json` thêm script: `"typecheck": "tsc --noEmit"`, `"check": "node .agents/scripts/zmp-check.mjs"`.
- **Biến `VITE_*` ở `.env` gốc**: template đặt `root: "./src"` nhưng `npm run build` chạy `vite build .` (root = gốc dự án) → dev đọc `.env*` trong `src/`, build đọc ở gốc: hai chế độ lệch nhau. Đặt `envDir` **tuyệt đối** trong `vite.config.mts`: `import { fileURLToPath } from "node:url";` rồi `envDir: fileURLToPath(new URL(".", import.meta.url))`. **Không dùng `envDir: ".."`** — khi build nó trỏ ra ngoài dự án và biến `VITE_*` thành `undefined` (đã kiểm bằng build thật). Chi tiết: `zalo-mini-app/references/project-setup.md` §4, §7. Chỉ biến có tiền tố `VITE_` lộ ra client — và **lộ trong bundle**, nên không bao giờ chứa secret.
- Template có 2 file import `zmp-sdk` ngoài wrapper (`src/components/layout.tsx` — `getSystemInfo`; `src/pages/index.tsx` — `openMiniApp`) → `zmp-check` cảnh báo `sdk-outside-wrapper`. Chuyển `layout.tsx` sang wrapper `system.ts`; trang `index.tsx` là **trang demo** ("Hello world!", đồng hồ, nút mở ZaUI Components) → thay bằng màn hình thật (`/zmp-screen`) trước khi gửi duyệt (CS 5.1: không tính năng demo).
- Đảm bảo `.gitignore` có `.env`, `www/`, `node_modules/` (template đã có).
- `app-config.json`: điền `app.title`; giữ `listCSS/listSyncJS/listAsyncJS` rỗng.
- Có backend → tạo `server/` với `.env.example` (`ZALO_APP_ID=`, `ZALO_APP_SECRET_KEY=`, ...) theo skill `zmp-backend-security`.
- Không đổi state library của template (jotai) trừ khi người dùng muốn.

Mẫu tối thiểu `[DỰ ÁN]` (kiểu đã đối chiếu `zmp-sdk@2.54.0`, `zmp-ui@1.11.15-2`):

```ts
// src/services/zmp/system.ts
import { getSystemInfo } from "zmp-sdk";

// Template layout passes this to <App theme>; zmp-ui accepts only "light" | "dark".
export function getZaloTheme(): "light" | "dark" {
  try {
    return getSystemInfo().zaloTheme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
```

```ts
// src/services/api/client.ts — the ONLY place that calls fetch (AGENTS.md rule 13). Canonical version of the kit.
import { zaloAccessToken } from "@/services/zmp/auth"; // zmp-sdk wrapper (zmp-backend-security → auth-flow.md §2)

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const BASE = import.meta.env.VITE_API_BASE_URL as string; // https://<domain>; VITE_* ends up in the bundle — never a secret

// Session token issued by YOUR backend. Memory only: Mini Apps have no localStorage/cookie.
let sessionToken: string | null = null;
let pendingLogin: Promise<void> | null = null;

type Options = { auth?: boolean; timeoutMs?: number };

async function send<T>(path: string, init: RequestInit, { auth = true, timeoutMs = 15000 }: Options): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const headers = new Headers(init.headers);
    if (auth && sessionToken) headers.set("Authorization", `Bearer ${sessionToken}`);
    if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    const res = await fetch(`${BASE}${path}`, { ...init, headers, signal: ctrl.signal });
    if (!res.ok) throw new ApiError(res.status, `HTTP ${res.status}`);
    return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
  } finally {
    clearTimeout(timer);
  }
}

/** Zalo access token → your session token; the backend verifies it with Zalo Graph API + appsecret_proof. */
function login(): Promise<void> {
  pendingLogin ??= (async () => {
    try {
      const accessToken = await zaloAccessToken(); // no consent popup needed (AGENTS.md §5)
      const body = JSON.stringify({ accessToken });
      sessionToken = (await send<{ token: string }>("/auth/zalo", { method: "POST", body }, { auth: false })).token;
    } finally {
      pendingLogin = null; // concurrent callers share one login
    }
  })();
  return pendingLogin;
}

/** Calls your backend. Public endpoints pass { auth: false } so they work before login and in the browser. */
export async function apiRequest<T>(path: string, init: RequestInit = {}, opts: Options = {}): Promise<T> {
  if (opts.auth === false) return send<T>(path, init, opts);
  if (!sessionToken) await login();
  try {
    return await send<T>(path, init, opts);
  } catch (e) {
    if (!(e instanceof ApiError) || e.status !== 401) throw e;
    sessionToken = null; // expired session: log in again, retry once
    await login();
    return send<T>(path, init, opts);
  }
}

export const logout = () => { sessionToken = null; };
```

`client.ts` cần `src/services/zmp/auth.ts` (mẫu ở `zmp-backend-security/references/auth-flow.md` §2) và backend có `POST /auth/zalo` trả `{ token }` (cùng file, phần server). Chưa có backend → mọi lời gọi dùng `{ auth: false }` hoặc chưa tạo `client.ts`. Đây là **bản `client.ts` duy nhất** của kit — các mẫu khác (`phone.ts`, `storage.md` §8) đều dùng `apiRequest` của file này. Không có API chính thức để hỏi "đang chạy trong Zalo hay browser" — wrapper dựa vào `try/catch` và trả trạng thái "chỉ hoạt động trong Zalo" khi lỗi.

## 4. Kiểm chứng

```bash
npm run typecheck      # = tsc --noEmit, cần typescript@^5 đã cài ở bước 2
npm run build          # → www/
node .agents/scripts/zmp-check.mjs
```

## 5. Bàn giao

Báo cáo file đã tạo và **các bước người dùng phải tự làm**:
- `npm install -g zmp-cli` (nếu chưa có) → `zmp login`; điền `APP_ID` vào `.env`, `VITE_API_BASE_URL` (https) nếu có backend.
- `zmp start` (xem giao diện trên browser) và `zmp start -D` (Device mode, quét QR bằng Zalo) — **API native chỉ chạy được ở Device mode**.
- Thay trang demo của template; tạo Zalo App + Mini App trên trang quản lý; hoàn tất xác thực doanh nghiệp (KYB) trước khi gửi duyệt (`zmp-release` → `publish-flow.md` §2).
