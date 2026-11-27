# Lưu trữ dữ liệu trong Zalo Mini App

Mục đích: chọn đúng tầng lưu trữ (Native Storage / API storage cũ / LFS), biết giới hạn, cơ chế xoá, quyền cần xin, và cách xử lý token xác thực.

Nguồn:
- `/docs/MA/api/native-storage/setItem`, `/getItem`, `/removeItem`, `/clear`, `/getNativeStorageInfo` (9/11/2026)
- `/docs/MA/api/lfs/localFileSystem`, `/isSupportLFS`, `/saveFile`, `/getFileInfo`, `/getSavedFileList`, `/removeSavedFile` (22/12/2025)
- `/docs/MA/api/intro` (mục Storage, Local File Storage), `/docs/MA/api/errorCode` (9/11/2026)
- `/docs/MA/intro/best-practices/cache-data`, `/intro/best-practices/call-restful-api`, `/intro/getting-started/convert-web-app-to-mini-app`, `/intro/getting-started/frequently-solved-issues`, `/intro/request-permission`, `/intro/intro/terminology`, `/intro/best-practices/authen-user` (9/11/2026)
- `zmp-sdk@2.54.0` `index.d.ts` (JSDoc `@deprecated`, `@behavior`)

Kiểm chứng: 2026-11-27

---

## 1. Điều phải nhớ trước

- `[ZALO]` Mini App **không hỗ trợ** `localStorage`, `sessionStorage`, `Cookie` → dùng **Native Storage** (`/docs/MA/intro/best-practices/cache-data`, `/call-restful-api`, convert-web-app).
- `[ZALO]` Native Storage là **quyền cần Zalo duyệt** ("Sử dụng native storage" — cần cho phép từ *Zalo*, `/docs/MA/intro/request-permission`). Chưa xin quyền → **lỗi với người dùng ngoài tập Admin/Developer**, trong khi Admin/Developer vẫn chạy bình thường (`/docs/MA/intro/getting-started/frequently-solved-issues`). Xem `permissions.md`.
- `[ZALO]` Trong môi trường phát triển (browser/`zmp start`), nhóm Native Storage **fallback về Local Storage**; chỉ khi chạy trong app Zalo mới lưu trong bộ nhớ của Zalo (JSDoc `@behavior` trong `zmp-sdk@2.54.0`). → Chạy ổn trên browser **không chứng minh** chạy ổn trên Zalo.

## 2. So sánh các tầng

| | `nativeStorage` | `setStorage` / `getStorage`… | `LFSStorage` |
|---|---|---|---|
| Trạng thái | **Khuyến nghị** (docs hiện hành) | **Deprecated** trong `zmp-sdk@2.54.0`; đã rút khỏi mục Storage của `/docs/MA/api/intro` | Hiện hành |
| Import | `import { nativeStorage } from "zmp-sdk"` | `from "zmp-sdk"` (vẫn export) | `import { LFSStorage } from "zmp-sdk"` |
| Kiểu gọi | **Đồng bộ** | Promise / callback | Promise / callback |
| Dữ liệu | **chỉ `string`** (key & value) | object | file |
| Giới hạn | **5MB** / Mini App | Không có trong tài liệu hiện hành | **10MB** local data / Mini App |
| Khi đầy | **Tự xoá dữ liệu cũ nhất** | — | Lỗi **`-300`**, không tự dọn |
| Min version | SDK **2.43.0** | — | SDK **2.51.0** · Android **25.11.02** · iOS **25.12.02** |
| Quyền Zalo | **Cần duyệt** ("Sử dụng native storage") | `[CHƯA XÁC MINH]` | `[CHƯA XÁC MINH]` — trang LFS không nêu |

Import `"zmp-sdk/apis"` cũng hợp lệ: hai entry `zmp-sdk` và `zmp-sdk/apis` export cùng bộ API (đối chiếu `index.d.ts` 2.54.0). Trang API hiện tại dùng `"zmp-sdk"`; các trang best-practice cũ dùng `"zmp-sdk/apis"`.

## 3. Native Storage

`[ZALO]` API (tất cả đồng bộ, SDK 2.43.0):

| Hàm | Trả về | Ghi chú |
|---|---|---|
| `nativeStorage.setItem(key: string, value: string)` | `void` | Đầy 5MB → xoá dữ liệu **cũ nhất** |
| `nativeStorage.getItem(key: string)` | `string` hoặc `null` nếu không có khoá | type `.d.ts` khai `string`; docs ghi có thể `null` → luôn kiểm tra |
| `nativeStorage.removeItem(key: string)` | `void` | |
| `nativeStorage.clear()` | `void` | xoá toàn bộ |
| `nativeStorage.getStorageInfo()` | `{ currentSize: number; limitSize: number }` (KB) | khác với hàm deprecated `getStorageInfo()` cấp gốc (async) |

**Mâu thuẫn trong docs**: trang `/intro/best-practices/cache-data` gọi `nativeStorage.setItem("recentLocations", locations)` với **mảng**; trang `setItem` và kiểu `.d.ts` (`ZodString`) yêu cầu `value: string`. → Theo `.d.ts`: luôn `JSON.stringify`.

`[ZALO]` Docs `getItem`: "Đảm bảo luôn sử dụng `try/catch` khi parse JSON để tránh lỗi có thể dẫn đến crash app."

```ts
// src/services/zmp/storage.ts
import { nativeStorage } from "zmp-sdk";

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = nativeStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    // Missing permission, missing key, or corrupted JSON: never crash the UI.
    return fallback;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    nativeStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    // e.g. -1403 when the "native storage" permission was not approved for this Mini App
    console.warn("[storage] write failed", key, (error as { code?: number }).code);
    return false;
  }
}
```

Lỗi có thể gặp (tra `error-codes.md`): `-1403` (chưa được cấp quyền tại trang quản lý), `-1404` (Zalo quá cũ, không hỗ trợ API). `[KHUYẾN NGHỊ]` bắt mọi lỗi và rơi về giá trị mặc định — storage là cache, không phải nguồn sự thật.

## 4. API storage cũ (deprecated)

`zmp-sdk@2.54.0` vẫn export nhưng đánh dấu `@deprecated`:

| Hàm cũ | Thay bằng |
|---|---|
| `setStorage({ data })` | `nativeStorage.setItem(key, value)` |
| `getStorage({ keys })` | `nativeStorage.getItem(key)` |
| `getStorageInfo()` (async) | `nativeStorage.getStorageInfo()` (sync) |
| `removeStorage({ keys })` | `nativeStorage.removeItem(key)` |
| `clearStorage({ prefix? })` | `nativeStorage.clear()` |

Không dùng cho code mới. Gặp trong code cũ → lên kế hoạch migrate (dữ liệu cũ không tự chuyển sang Native Storage — `[CHƯA XÁC MINH]`, kiểm tra trên thiết bị).

## 5. Local File System (LFS)

`[ZALO]` `/docs/MA/api/lfs/localFileSystem`:

| Loại file | Sinh ra bởi | Vòng đời | Đường dẫn Android / iOS |
|---|---|---|---|
| **Local cache file** | `openMediaPicker`… | Tạm; **xoá khi app khởi động lại** | `https://miniprogram/MPStorage/LFS/caches/<file>` / `miniappres://miniprogram/MPStorage/LFS/caches/<file>` |
| **Local data file** | `LFSStorage.saveFile` (từ URL **https** hoặc từ file tạm) | Bền; tối đa **10MB/app**; vượt → `-300` | `.../LFS/data/<file>` (cùng prefix) |

| Hàm | Tham số | Trả về | Lỗi |
|---|---|---|---|
| `isSupportLFS()` | — | `{ support: boolean }` | — |
| `saveFile({ filePath })` | URL mạng (https) hoặc đường dẫn file tạm | `{ savedPath }` | `-300` đầy 10MB · `-301` thiết bị hết dung lượng · `-302` không thấy file / dùng http · `-303` đang tải · `-304` mất mạng · `-305` tải thất bại |
| `getFileInfo({ filePath, digestAlgorithm })` | `md5` (mặc định theo docs) \| `sha1` — type 2.54.0 **bắt buộc truyền** `digestAlgorithm` | `{ size, digest, type }` | `-302` |
| `getSavedFileList({})` | — | `{ list: { filePath, size, createTime, type }[] }` | — |
| `removeSavedFile({ filePath })` | — | — | `-302` |

```ts
import { LFSStorage } from "zmp-sdk";

const LIMIT_BYTES = 10 * 1024 * 1024;

export async function saveForOffline(url: string): Promise<string | null> {
  try {
    const { support } = await LFSStorage.isSupportLFS();
    if (!support) return null; // fallback: keep using the remote URL

    const { list } = await LFSStorage.getSavedFileList({});
    let used = list.reduce((sum, f) => sum + f.size, 0);
    // Free space oldest-first; the platform does not evict LFS data files for you.
    for (const f of [...list].sort((a, b) => a.createTime - b.createTime)) {
      if (used < LIMIT_BYTES * 0.8) break;
      await LFSStorage.removeSavedFile({ filePath: f.filePath });
      used -= f.size;
    }
    const { savedPath } = await LFSStorage.saveFile({ filePath: url });
    return savedPath;
  } catch (error) {
    const code = (error as { code?: number }).code;
    if (code === -300 || code === -301) return null; // storage full
    return null; // -302..-305: bad path / network: keep remote URL
  }
}
```
(`isSupportLFS` cần SDK ≥ 2.51.0; trên SDK/Zalo cũ hơn lời gọi sẽ lỗi → khối `try/catch` ở trên trả `null`.)

## 6. Cây quyết định

```
Cần lưu gì?
├─ Bí mật (App Secret, private key, khoá thanh toán) → KHÔNG BAO GIỜ ở client. Backend.
├─ File (ảnh/video/tài liệu) cần dùng lại offline → LFS (isSupportLFS trước; không hỗ trợ → dùng URL server)
├─ Chuỗi/JSON nhỏ: cache danh sách, tìm kiếm gần đây, tuỳ chọn UI → nativeStorage (đã xin quyền)
└─ Trạng thái chỉ cần trong phiên → bộ nhớ (state React/jotai/zustand), không cần storage
```

## 7. Chiến lược cache (best practice)

- `[ZALO]` Native Storage tối đa 5MB và **tự xoá dữ liệu cũ khi đầy** → dữ liệu có thể biến mất bất cứ lúc nào.
- `[KHUYẾN NGHỊ]` Storage chỉ là cache: luôn có đường lấy lại từ server. Mẫu stale-while-revalidate:

```ts
import { readJson, writeJson } from "./storage";

const TTL_MS = 5 * 60 * 1000;

export async function getCached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = readJson<{ at: number; data: T } | null>(key, null);
  if (cached && Date.now() - cached.at < TTL_MS) return cached.data;
  try {
    const data = await fetcher();
    writeJson(key, { at: Date.now(), data });
    return data;
  } catch (error) {
    if (cached) return cached.data; // offline: serve stale data, tell the user it may be outdated
    throw error;
  }
}
```

- `[KHUYẾN NGHỊ]` Khoá có tiền tố (`cache.*`, `prefs.*`, `session.*`) để xoá chọn lọc bằng `removeItem` (Native Storage không có xoá theo prefix; `clear()` xoá hết).
- `[KHUYẾN NGHỊ]` Theo dõi `nativeStorage.getStorageInfo()` nếu cache lớn; đừng để cache "đẩy" mất dữ liệu quan trọng hơn (vì cơ chế xoá cũ nhất).

## 8. Token xác thực

- `[ZALO]` Gửi thông tin xác thực bằng **header** (`Authorization: Bearer <JWT>`), **không dùng cookie** (`/docs/MA/intro/best-practices/call-restful-api`).
- `[ZALO]` Định danh với backend bằng một trong hai: dùng thẳng Access Token của Zalo, hoặc phát hành **Authentication Token riêng** (khuyến nghị **JWT**).
- `[ZALO]` Luồng đăng nhập: `getAccessToken()` → gửi lên server → server gọi `https://graph.zalo.me/v2.0/me` với header `access_token` + `appsecret_proof` = hex HMAC-SHA256, **khoá = App Secret, dữ liệu = access token** (tức `hash_hmac('sha256', access_token, app_secret)`; bắt buộc từ 01/01/2024) → tạo/khớp tài khoản (`/docs/MA/intro/best-practices/authen-user`). Từ SDK 2.35.0 `getAccessToken` không cần người dùng xác nhận (trừ Zalo App có nhiều hơn 1 Mini App).
- `[KHUYẾN NGHỊ]` Giữ JWT phiên **trong bộ nhớ**; mỗi lần mở app chạy lại luồng `getAccessToken` → backend (rẻ, không hỏi người dùng). Chỉ lưu JWT vào Native Storage khi thật cần (và khi đó phải đã được duyệt quyền native storage), TTL ngắn, xoá khi đăng xuất/401.

Mẫu `src/services/api/client.ts` chuẩn của kit (token phiên chỉ trong bộ nhớ, tự đăng nhập lại khi 401, `auth: false` cho endpoint công khai) nằm ở skill `zmp-scaffold` §3 — dùng đúng bản đó, không tạo bản thứ hai.
Backend phải trả CORS `Access-Control-Allow-Origin: https://h5.zdn.vn` cho cả `OPTIONS` và cho phép header `Authorization` (xem `troubleshooting.md`).

## 9. Cấm

- Không dùng `localStorage`/`sessionStorage`/`document.cookie` (kể cả qua thư viện: persist middleware mặc định của zustand/jotai dùng `localStorage` → phải truyền storage adapter bọc `nativeStorage`).
- Không lưu App Secret, private key, khoá thanh toán ở client.
- Không dùng giá trị trong storage làm căn cứ phân quyền (client sửa được) — quyền hạn xác minh ở server.
- `[KHUYẾN NGHỊ]` Hạn chế lưu dữ liệu cá nhân (SĐT, vị trí) dạng rõ; nếu lưu phải xoá được khi người dùng rút đồng ý (Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 + Nghị định 356/2025/NĐ-CP; Nghị định 13/2023 đã hết hiệu lực từ 01/01/2026 — xem skill `zmp-release`).
