# Luồng xác thực, đổi token số điện thoại/vị trí, phiên và CORS

Mục đích: hướng dẫn đúng và đủ để backend xác minh danh tính người dùng Mini App, đổi token số điện thoại/vị trí, phát phiên riêng và cấu hình CORS.

Nguồn:
- `/docs/MA/intro/best-practices/authen-user` (cập nhật 9/11/2026)
- `/docs/MA/intro/best-practices/call-restful-api` (9/11/2026)
- `/docs/MA/api/user/user-information/getAccessToken`, `getPhoneNumber`, `getUserInfo`, `getUserID` (9/11/2026)
- `/docs/MA/api/location/getLocation` (9/11/2026)
- `/docs/MA/api/errorCode` (9/11/2026) — mã lỗi 114–119
- `/docs/MA/intro/getting-started/frequently-solved-issues` (9/11/2026) — CORS, gọi API Server-Server
- `/docs/Social/social-api/tai-lieu/thong-tin-ten-anh-dai-dien`, `/docs/Social/social-api/tham-khao/ma-loi` (Graph API `/v2.0/me`)
- Type definitions `zmp-sdk@2.54.0` (`index.d.ts`)

Kiểm chứng: 2026-11-27

---

## 1. Sơ đồ

```
Mini App (client — KHÔNG tin được)
  accessToken = await getAccessToken()             // zmp-sdk
  POST https://api.cua-ban.vn/auth/zalo  { accessToken }
        │
        ▼
Backend của bạn (ranh giới tin cậy)
  proof = HMAC_SHA256(key = ZALO_APP_SECRET_KEY, msg = accessToken) → hex
  GET https://graph.zalo.me/v2.0/me?fields=id,name,picture
      headers: access_token: <accessToken>
               appsecret_proof: <proof>
        │
        ▼
Zalo Graph API → { "id": "...", "name": "...", "picture": {...}, "error": 0, "message": "Success" }
        │
        ▼
Backend: id = danh tính thật → upsert user → phát JWT phiên CỦA BẠN
        │
        ▼
Client: lưu JWT (nativeStorage), gửi header Authorization: Bearer <jwt>
```

## 2. Phía client

| API | Trả về | Ghi chú |
|---|---|---|
| `getAccessToken()` | `Promise<string>` | [ZALO] Từ SDK 2.35.0 lấy được token **không cần người dùng xác nhận**; token này chỉ cho phép lấy **ID**. Muốn tên + ảnh: gọi `authorize` xin `scope.userInfo` trước. Zalo App có >1 Mini App thì vẫn hỏi xác nhận cho từng Mini App. (`api/user/user-information/getAccessToken`) |
| `getUserID()` | `Promise<string>` | [ZALO] SDK ≥ 2.32.2, không cần xác nhận. ID theo **Zalo App** (các Mini App cùng Zalo App ID dùng chung). |
| `getUserInfo({ autoRequestPermission })` | `{ userInfo: { id, name, avatar, idByOA, followedOA, isSensitive } }` | [ZALO] Tên/ảnh cần quyền; từ chối → `AppError` code `-1401`. `idByOA` chỉ có khi Mini App đã xác thực bởi OA, hoặc Zalo App liên kết OA và user đã follow OA. |
| `getPhoneNumber()` | `{ token?: string }` | [ZALO] SDK ≥ 2.13.0. **Token, không phải số điện thoại.** Dùng 1 lần, hết hạn **2 phút**. |
| `getLocation()` | `{ token?: string }` | [ZALO] Token dùng 1 lần, hết hạn **2 phút**. |

> Mọi giá trị ở bảng trên lấy ở client đều **giả mạo được**. `getUserID()`/`getUserInfo().id` chỉ dùng để hiển thị; danh tính dùng ở backend phải là `id` do backend tự lấy từ Graph API. [KHUYẾN NGHỊ — client là JS trên máy người dùng, sửa được mọi request]

Import: tài liệu ghi `import { getAccessToken } from "zmp-sdk"`, ví dụ Checkout dùng `"zmp-sdk/apis"`; cả hai đều có trong `zmp-sdk@2.54.0`. [ZALO]

Hai lớp tách riêng theo luật 13 của `AGENTS.md`: SDK ở `src/services/zmp/`, gọi backend ở `src/services/api/` (qua `client.ts` chuẩn).

```ts
// client: src/services/zmp/auth.ts — the only place that touches zmp-sdk
import { getAccessToken, getPhoneNumber } from "zmp-sdk";

export const zaloAccessToken = (): Promise<string> => getAccessToken();

/** Returns the one-time phone token, or null when the user denied permission. */
export async function requestPhoneToken(): Promise<string | null> {
  try {
    const { token } = await getPhoneNumber();
    return token || null;
  } catch (err) {
    const code = (err as { code?: number }).code;
    if (code === -201 || code === -202 || code === -2002) return null; // user denied permission
    throw err; // -1403 (permission not approved by Zalo), -1404 (Zalo too old)... → caller shows an error state
  }
}
```

```ts
// src/services/api/phone.ts — backend call for the phone feature (fetch only through client.ts)
import { apiRequest } from "@/services/api/client";
import { zaloAccessToken } from "@/services/zmp/auth";

/** Send the one-time token right away (2-minute lifetime); the backend exchanges it at Zalo Graph API /v2.0/me/info. */
export async function exchangePhoneToken(code: string): Promise<string> {
  const accessToken = await zaloAccessToken();
  const { phone } = await apiRequest<{ phone: string }>("/me/phone", {
    method: "POST",
    body: JSON.stringify({ code, accessToken }),
  });
  return phone;
}
```

Đăng nhập (`getAccessToken()` → `POST /auth/zalo` → session token) đã nằm trong `src/services/api/client.ts` chuẩn của kit (skill `zmp-scaffold` §3): token chỉ giữ trong bộ nhớ, tự đăng nhập lại khi 401.

Mã lỗi quyền (`api/errorCode`) [ZALO]: `-201` người dùng từ chối · `-202` từ chối và chọn không hỏi lại · `-2002` đã từ chối trước đó · `-1401` chưa cấp thông tin xác thực · `-1404` phiên bản Zalo chưa hỗ trợ API.

UX xin quyền [ZALO] (`getPhoneNumber`, `authen-user`): chỉ xin số điện thoại khi người dùng bắt đầu dùng tính năng cần nó (đặt hàng, đăng ký thành viên…); nếu bắt buộc thì phải có màn hình onboarding giải thích lý do + mục đích. Luồng xin quyền không rõ mục đích → **bị từ chối duyệt** (Điều khoản 5.3.3 bản 25/09/2026; docs API còn ghi số cũ "3.3.4").

## 3. Backend: xác minh access token

### 3.1 Đặc tả `GET https://graph.zalo.me/v2.0/me`

| Mục | Giá trị | Nhãn |
|---|---|---|
| Header `access_token` | access token từ `getAccessToken()` | [ZALO] `authen-user` |
| Header `appsecret_proof` | `hex(HMAC_SHA256(key = Zalo App Secret Key, message = access_token))` | [ZALO] bắt buộc từ **01/01/2024** |
| Query `fields` | danh sách field, phân cách bằng dấu phẩy. Ví dụ docs MA: `id,name,birthday,picture`; docs Social: `id,name,picture` | [ZALO] |
| Response type | `text/json` | [ZALO] |
| Thành công | `{ "id", "name", "picture": { "data": { "url" } }, "is_sensitive", "error": 0, "message": "Success" }` | [ZALO] |
| `id` | duy nhất cho mỗi người dùng **trên mỗi Zalo App ID**; app khác không dùng được ID của nhau | [ZALO] |
| Ảnh lớn hơn | `picture.type(large)` trong `fields` (small/normal/large) | [ZALO] Social |
| `is_sensitive: true` | tài khoản thuộc nhóm cần xác minh + áp dụng xử lý dữ liệu phù hợp (người đã chết/mất tích, không biết chữ, khuyết tật, trẻ em…) | [ZALO] |

Lỗi (body có `error` ≠ 0 và `message`) — bảng mã của Social API [ZALO `Social/social-api/tham-khao/ma-loi`]:

| `error` | Ý nghĩa | Xử lý |
|---|---|---|
| `452` | Session key invalid (sai định dạng hoặc user đã thu hồi) | 401, client lấy token mới |
| `210` | User not visible | 401/403 |
| `-501` | Thông tin cá nhân bị giới hạn vì **IP không ở Việt Nam** | Đặt server gọi Graph API tại VN hoặc chấp nhận dữ liệu giới hạn |
| `100` | Invalid parameter | kiểm tra `fields` |

- Field `birthday` xuất hiện trong ví dụ của docs MA nhưng **không có trong bảng thuộc tính** của docs Social → [CHƯA XÁC MINH], đừng phụ thuộc vào nó.
- Từ SDK 2.35.0, access token mặc định chỉ cho lấy ID; Graph API trả gì cho `name`/`picture` khi user **chưa** cấp `scope.userInfo` → [CHƯA XÁC MINH]. Code phải chịu được việc thiếu `name`/`picture`.
- Thời hạn của access token Mini App: **Không có trong tài liệu**. Chỉ dùng nó lúc đăng nhập để đổi lấy phiên của bạn. [KHUYẾN NGHỊ]

### 3.2 Code mẫu (Node ≥ 18, TypeScript, không phụ thuộc framework)

```ts
// server/src/zalo/identity.ts
import { createHmac } from "node:crypto";

const APP_SECRET = process.env.ZALO_APP_SECRET_KEY;
if (!APP_SECRET) throw new Error("Missing ZALO_APP_SECRET_KEY");

export class ZaloAuthError extends Error {
  constructor(public readonly zaloError: number | null, message: string) {
    super(message);
  }
}

export function appsecretProof(accessToken: string): string {
  return createHmac("sha256", APP_SECRET!).update(accessToken).digest("hex");
}

type GraphMe = {
  id?: string;
  name?: string;
  picture?: { data?: { url?: string } };
  is_sensitive?: boolean;
  error: number;
  message: string;
};

export async function verifyZaloAccessToken(accessToken: unknown) {
  if (typeof accessToken !== "string" || accessToken.length === 0 || accessToken.length > 4096) {
    throw new ZaloAuthError(null, "invalid access token format");
  }
  const url = "https://graph.zalo.me/v2.0/me?fields=id,name,picture";
  const res = await fetch(url, {
    method: "GET",
    headers: { access_token: accessToken, appsecret_proof: appsecretProof(accessToken) },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new ZaloAuthError(null, `graph http ${res.status}`);
  const body = (await res.json()) as GraphMe;
  if (body.error !== 0 || !body.id) {
    // never log accessToken or proof
    throw new ZaloAuthError(body.error, body.message);
  }
  return {
    zaloUserId: body.id,
    name: body.name,
    avatarUrl: body.picture?.data?.url,
    isSensitive: body.is_sensitive === true,
  };
}
```

## 4. Đổi token số điện thoại / vị trí

| Mục | Giá trị | Nhãn |
|---|---|---|
| Endpoint | `GET https://graph.zalo.me/v2.0/me/info` | [ZALO] `getPhoneNumber`, `getLocation` |
| Header `access_token` | access token người dùng (`getAccessToken`) | [ZALO] |
| Header `code` | token từ `getPhoneNumber()` / `getLocation()` | [ZALO] |
| Header `secret_key` | **Zalo App Secret Key** (lấy tại developers.zalo.me → Quản lý ứng dụng) | [ZALO] |
| Thời hạn token | dùng **1 lần**, hết hạn **2 phút** | [ZALO] |
| `appsecret_proof` | Tài liệu **không** yêu cầu cho `/me/info` (gửi thẳng `secret_key`) | [ZALO] |

Phản hồi:
```json
{ "data": { "number": "849123456789" }, "error": 0, "message": "Success" }
{ "data": { "provider": "gps", "latitude": "10.758341", "longitude": "106.745863", "timestamp": "1666249171003" }, "error": 0, "message": "Success" }
```
- Số điện thoại dạng `84xxxxxxxxx` (không có `+`, không có `0` đầu) — chuẩn hoá trước khi so khớp với dữ liệu nội bộ. [KHUYẾN NGHỊ, suy ra từ ví dụ]
- Toạ độ là **chuỗi**, không phải số. [ZALO ví dụ]

Mã lỗi (`api/errorCode`, nhóm lỗi > 0 là lỗi Server-Server) [ZALO]:

| Mã | Message | Ý nghĩa |
|---|---|---|
| `114` | code is empty | thiếu `code` |
| `115` | code is invalid | `code` sai/hết hạn |
| `116` | secret_key is empty | thiếu `secret_key` |
| `117` | secret_key is invalid | sai secret key |
| `118` | code is invalid | `code` thuộc **ứng dụng khác** |
| `119` | code has already been used | `code` đã dùng |

```ts
// server/src/zalo/user-info.ts
import { ZaloAuthError } from "./identity";

export async function exchangeUserInfoToken<T>(accessToken: string, code: string): Promise<T> {
  const res = await fetch("https://graph.zalo.me/v2.0/me/info", {
    method: "GET",
    headers: { access_token: accessToken, code, secret_key: process.env.ZALO_APP_SECRET_KEY! },
    signal: AbortSignal.timeout(8000),
  });
  const body = (await res.json()) as { data?: T; error: number; message: string };
  if (body.error !== 0 || !body.data) throw new ZaloAuthError(body.error, body.message);
  return body.data;
}
// usage: const { number } = await exchangeUserInfoToken<{ number: string }>(accessToken, code);
```

Quy tắc dùng:
- Backend phải **xác minh `accessToken` thuộc đúng user của phiên** (gọi `/v2.0/me`, so `id` với `zaloUserId` trong JWT) trước khi gắn số điện thoại vào tài khoản — nếu không, kẻ tấn công gửi token của người khác. [KHUYẾN NGHỊ]
- Lỗi `115`/`119` → client gọi lại `getPhoneNumber()` lấy token **mới**; không retry token cũ. [KHUYẾN NGHỊ, suy ra từ tính chất 1 lần/2 phút]
- Không gọi `/me/info` từ client: cần `secret_key`, và docs FAQ ghi rõ gọi API Server-Server từ Mini App là "lỗ hổng bảo mật lớn" + bị chặn bởi CORS/IP. [ZALO `frequently-solved-issues`]

## 5. Phiên của hệ thống bạn

[ZALO `call-restful-api`] Có thể định danh user khi gọi API bằng (a) dùng trực tiếp Access Token, hoặc (b) token riêng — **Zalo khuyến nghị JWT**. Mini App **không hỗ trợ LocalStorage, SessionStorage, Cookie** → truyền xác thực qua **header**, không qua cookie.

Thiết kế khuyến nghị [KHUYẾN NGHỊ — chuẩn OWASP session management]:

| Thành phần | Thiết kế |
|---|---|
| Access JWT | `{ sub: <internal user id>, zid: <hash(zaloUserId)>, iat, exp: iat+15–60 phút, jti }`, ký HS256/ES256 bằng khoá server, verify chữ ký + `exp` mọi request |
| Refresh token | chuỗi ngẫu nhiên ≥ 32 byte, lưu **hash** trong DB, xoay vòng mỗi lần dùng, thu hồi khi đăng xuất |
| Lưu ở client | `nativeStorage` của zmp-sdk (không dùng `localStorage`) |
| Không làm | Không nhét PII (SĐT, tên) vào JWT — payload chỉ là base64. Không coi Zalo access token là phiên dài hạn. |
| Hết phiên | Client gọi lại `getAccessToken()` → `/auth/zalo` (không cần người dùng thao tác) |

```ts
// server/src/routes/auth.ts — Express shown; same logic works in Hono/Fastify
app.post("/auth/zalo", rateLimit({ windowMs: 60_000, max: 20 }), async (req, res) => {
  try {
    const profile = await verifyZaloAccessToken(req.body?.accessToken);
    const user = await users.upsertByZaloId(profile.zaloUserId, {
      name: profile.name,
      avatarUrl: profile.avatarUrl,
      isSensitive: profile.isSensitive,
    });
    const session = await sessions.issue(user.id); // short JWT + rotating refresh token
    res.json({ token: session.accessJwt, refreshToken: session.refreshToken, expiresIn: session.expiresIn });
  } catch (e) {
    const zaloError = e instanceof ZaloAuthError ? e.zaloError : null;
    logger.warn({ event: "auth_failed", zaloError }); // no token, no proof
    res.status(401).json({ message: "Xác thực không thành công" });
  }
});
```

Sai lầm cấm:
```ts
app.post("/auth", (req) => login(req.body.userId));            // trusts client-declared identity
app.post("/register", (req) => createUser(req.body.phone));    // phone not from /me/info
```

## 6. CORS cho `https://h5.zdn.vn`

[ZALO `call-restful-api`, `frequently-solved-issues`]:
- Mini App chạy trên domain của Zalo → server phải trả `Access-Control-Allow-Origin: https://h5.zdn.vn`.
- **Phải xử lý cả preflight `OPTIONS`** — lỗi kinh điển "Response to preflight request doesn't pass access control check".
- `Access-Control-Allow-Origin` **chỉ được chứa 1 origin**; nhiều origin → kiểm tra `Origin` của request và **echo đúng một giá trị**.
- Header tuỳ chỉnh (vd. `Authorization`) phải có trong `Access-Control-Allow-Headers`, nếu không sẽ "Network Error".
- API phải là **HTTPS có domain** với SSL còn hạn; `https://<IP>:443` hay `http://...` đều hỏng (Mini App chạy trong Secure Context).
- CORS là cơ chế của trình duyệt; lỗi phải sửa **ở server**.

```ts
// server/src/http/cors.ts — framework-neutral
// Dev origins are opt-in (CORS_DEV_ORIGINS="http://localhost:3000") so a prod server
// that forgets NODE_ENV never trusts localhost by accident.
const ALLOWED = new Set([
  "https://h5.zdn.vn",
  ...(process.env.CORS_DEV_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean),
]);

export function corsHeaders(origin: string | undefined): Record<string, string> {
  const h: Record<string, string> = { Vary: "Origin" };
  if (origin && ALLOWED.has(origin)) {
    h["Access-Control-Allow-Origin"] = origin; // exactly one origin
    h["Access-Control-Allow-Methods"] = "GET,POST,PUT,PATCH,DELETE,OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type,Authorization";
    h["Access-Control-Max-Age"] = "600";
  }
  return h;
}

// Express wiring: must run BEFORE routes and answer OPTIONS itself
app.use((req, res, next) => {
  res.set(corsHeaders(req.headers.origin));
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
```

- Không dùng `*` ở production, không `credentials: true` (không dùng cookie). [KHUYẾN NGHỊ]
- CORS **không phải xác thực**: curl/Postman/script bỏ qua CORS hoàn toàn. Bảo vệ thật là JWT + phân quyền + rate limit (xem `security-rules.md`). [KHUYẾN NGHỊ]
- Endpoint webhook (Checkout callback/notify, Open API webhook) là server→server: **không cần** CORS, nhưng cần verify chữ ký.

## 7. Kiểm thử

- `getAccessToken`, `getPhoneNumber`, `createOrder`… chỉ chạy đúng **trong ứng dụng Zalo thật**; trình duyệt/simulator chỉ xem giao diện. Dùng chế độ Device (hot reload trong Zalo) để test luồng thật. [ZALO `frequently-solved-issues`]
- Debug bản Live: thêm `?zDebug=true` vào deeplink `https://zalo.me/s/<miniAppId>/?zDebug=true`. [ZALO `frequently-solved-issues`]

## 8. Checklist

- [ ] `ZALO_APP_SECRET_KEY` chỉ ở server (env/secret manager); không có trong `src/` client, không trong bundle.
- [ ] `/auth/zalo` gọi `/v2.0/me` với `appsecret_proof` tính mới mỗi request; chỉ dùng `id` trả về.
- [ ] Không endpoint nào nhận `userId`/`phone` từ body làm danh tính.
- [ ] Token SĐT/vị trí đổi ngay ở server; lỗi `115/119` → xin token mới.
- [ ] JWT hạn ngắn, verify mọi request, không chứa PII; refresh token xoay vòng, lưu hash.
- [ ] CORS echo đúng 1 origin `https://h5.zdn.vn`, trả lời `OPTIONS`, cho phép header `Authorization`.
- [ ] Rate limit `/auth/*` và `/me/phone`.
- [ ] Log không chứa access token, proof, secret, số điện thoại, toạ độ.
