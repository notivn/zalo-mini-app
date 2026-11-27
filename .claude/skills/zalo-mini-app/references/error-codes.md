# Mã lỗi Zalo Mini App — nghĩa và cách xử lý

Mục đích: tra mã lỗi `AppError.code` của `zmp-sdk` (và các mã server-side liên quan) kèm hành động cụ thể cho app.

Nguồn (`https://docs.zaloplatforms.com/docs/MA/` + đường dẫn): `api/errorCode` (bảng chính, min SDK 2.21.0), `api/lfs/{saveFile,getFileInfo,removeSavedFile,localFileSystem}`, `api/media/file/{openMediaPicker,downloadFile}`, `api/device/bio-authentication/{checkStateBioAuthentication,openBioAuthentication}`, `api/user/authorization/authorize`, `api/user/user-information/{getUserInfo,getPhoneNumber}`, `api/zalo/{followOA,interactOA,addRating,openProfilePicker}`, `api/media/camera/checkZaloCameraPermission`, `checkoutSdk/errorcodes`, `openApis/errorCode`. Type `AppError` trong `zmp-sdk@2.54.0`.
Kiểm chứng: 2026-11-27 (các trang ghi "Cập nhật lần cuối: 9/11/2026"; LFS 22/12/2025).

---

## 1. Cách bắt lỗi

[ZALO] `api/errorCode`: hầu hết API trả Promise ⇒ khuyến khích `async/await` + `try/catch`; có thể dùng `.catch()` hoặc callback `fail` (khi truyền `success`/`fail`, API **không** trả Promise nữa).

```ts
import { AppError } from "zmp-sdk";
// AppError: { code: number; message: string | string[]; api?: string | symbol; detail?: any }

export const errorCode = (e: unknown): number | undefined =>
  e instanceof AppError ? e.code : (e as { code?: number } | null)?.code;
```

- *"Các mã lỗi không đề cập API(s) áp dụng với tất cả API trong ZMP SDK."*
- *"Các mã lỗi > 0 là lỗi khi tích hợp Server-Server, ví dụ như truy xuất số điện thoại từ token của `getPhoneNumber`."* (ngoại lệ: nhóm sinh trắc học 100–108 trả về ở client).
- [KHUYẾN NGHỊ] Không hiện mã trần cho user; map sang câu tiếng Việt + hành động. Log `code`, `api`, `message` vào telemetry.

---

## 2. Lỗi chung (mọi API)

| Mã | Message (docs) | Nghĩa | App nên làm |
|---|---|---|---|
| `-203` | This action reached the limit | Vượt số lần gọi API cho phép | Chặn nút, backoff; báo "thao tác quá nhanh, thử lại sau" |
| `-1400` | Bad request | Tham số không hợp lệ | Lỗi lập trình: sửa code (thường do sai kiểu, thiếu field bắt buộc, sai cấu trúc như `openWebview` không dùng `config`). Không retry |
| `-1403` | "You don" (bị cắt cụt trên docs) | *"Bạn cần xin cấp quyền tại trang Quản lý ứng dụng."* | Thiếu Zalo duyệt quyền. Khai báo ở Mini App Center (`permissions.md` §4). Không xảy ra với Developer/Admin ⇒ kiểm tra lại bằng tài khoản thường trên bản Live ngay sau publish (`permissions.md` §1) |
| `-1404` | This API is not supported in this version of Zalo | Zalo trên máy quá cũ | `requestUpdateZalo()` + fallback UI. Luôn có nhánh này cho API mới |
| `-1408` | Request timeout. Please try again later. | Hết thời gian xử lý | Cho retry thủ công; kiểm tra mạng |
| `-2000` | Unknown error. Please try again later. | Không xác định | Log đầy đủ, thông báo chung, cho thử lại |
| `-2001` | Can not decode id. Please check your params again. | ID truyền vào không hợp lệ | Sửa code (sai `appId`, OA `id`, user `id`...). Không retry |

## 3. Quyền & xác thực

| Mã | Message | Nghĩa | App nên làm |
|---|---|---|---|
| `-201` | User deny request permission! | User từ chối cấp quyền (`authorize`, `followOA`, `interactOA`... theo ví dụ trên từng trang) | Không hỏi lại ngay; chế độ suy giảm; cho xin lại khi user chủ động mở lại tính năng |
| `-202` | User deny request permission! | Từ chối và chọn **không hỏi lại** | Không popup; hiện nút `openPermissionSetting()` |
| `-2002` | User denied | Đã từ chối trước đó và không muốn hỏi lại | Như `-202` |
| `-1401` | User Authentication Required. Please grant User Authentication permission before requesting User Permission | User chưa cấp thông tin xác thực; với `getUserInfo`: từ chối tên + avatar | Tiếp tục với `getUserID()`; chỉ xin `scope.userInfo` khi cần, có giải thích |

## 4. Đổi token phía server (phone / location) — mã > 0

Endpoint `GET https://graph.zalo.me/v2.0/me/info` (headers `access_token`, `code`, `secret_key`).

| Mã | Message | App/Backend nên làm |
|---|---|---|
| `114` | code is empty | Client không gửi token (hoặc token `""` — `getLocation` ở môi trường dev luôn trả `""`) |
| `115` | code is invalid | Token sai/hết hạn (2 phút) ⇒ client gọi lại `getPhoneNumber`/`getLocation` |
| `116` | secret_key is empty | Lỗi cấu hình backend |
| `117` | secret_key is invalid | Sai App Secret (kiểm tra đúng Zalo App) |
| `118` | code is invalid (thuộc ứng dụng khác) | Token lấy từ Mini App thuộc Zalo App khác ⇒ kiểm tra cặp App ID/secret |
| `119` | code has already been used | Token đã dùng ⇒ **không retry token cũ**; xin token mới. Thường do retry/double-submit |

## 5. File / LFS / tải xuống

| Mã | Message | Nguồn | App nên làm |
|---|---|---|---|
| `-300` | Your max 10MB of local storage data is reached | `saveFile`, `lfs/localFileSystem` (không có trong bảng `api/errorCode`) | `getSavedFileList` + `removeSavedFile` dọn file cũ rồi thử lại |
| `-301` | Your device run out of storage | bảng chung, `saveFile` | Báo máy hết dung lượng |
| `-302` | File cannot be found. Please check your param again. | bảng chung, `saveFile`, `getFileInfo`, `removeSavedFile` | Đường dẫn dùng `http` (chỉ hỗ trợ `https`) hoặc file không tồn tại (cache bị xoá khi app khởi động lại) |
| `-303` | Please wait... We're still download the file. | bảng chung, `saveFile` | Đang tải: chặn gọi trùng, chờ |
| `-304` | No Internet connection. Please check your network settings. | bảng chung, `saveFile` | Báo mất mạng, cho thử lại |
| `-305` | Download failed. Please check your network or file path again. | bảng chung, `saveFile` | Kiểm tra URL/mạng, cho thử lại |
| `-306` | File type unsupported | bảng chung | Định dạng ngoài danh sách của `downloadFile` |
| `-700` | Download failed. Please check your URL again. | bảng chung | URL không hợp lệ (phải `https://`) |
| `-701` | Unsupported file type | bảng chung | Định dạng không hỗ trợ |
| `-702` | Download failed. Please check your network or file path again. | bảng chung | Tải thất bại; cho thử lại |
| `-703` | Open document failed | bảng chung | Mở tài liệu thất bại (`openDocument`): fallback hiển thị bằng `react-pdf@5.x` hoặc link |

Ghi chú: trang `saveFile` mô tả `-300` là giới hạn của "local cache files", còn `lfs/localFileSystem` nói giới hạn 10MB áp cho **local data files** — theo `localFileSystem` (cache là tạm, data mới bị giới hạn).

## 6. Media

| Mã | Message | App nên làm |
|---|---|---|
| `-2003` | User cancel | User huỷ chọn media: im lặng, không báo lỗi |
| `-2004` | Unable to pick media | Không chọn/không upload được: kiểm tra mạng và `serverUploadUrl` (server phải trả JSON `error: 0`) |
| `-2005` | Unable to save image | `saveImageToGallery` thất bại: kiểm tra URL/base64, quyền duyệt |
| `-2006` | Unable to save video | `saveVideoToGallery` thất bại (iOS tối đa 100MB) |

## 7. Sinh trắc học (trả về ở client)

| Mã | Nghĩa | Nguồn | App nên làm |
|---|---|---|---|
| `100` | Lỗi không xác định khi xác thực | bảng chung, `checkStateBioAuthentication` | Fallback sang xác thực khác |
| `101` | Xác thực thất bại 3 lần liên tiếp (Android) | bảng chung | Fallback, không mời lại ngay |
| `102` | User huỷ xác thực | bảng chung | Im lặng |
| `103` | Thất bại, user chọn nhập mật khẩu (iOS) | bảng chung | Chuyển sang luồng mật khẩu/OTP của app |
| `107` | Thiết bị chưa thiết lập khoá sinh trắc học | `checkStateBioAuthentication` (không có trong bảng chung) | Ẩn tính năng hoặc hướng dẫn vào cài đặt thiết bị |
| `108` | Xác thực quá nhiều lần, sinh trắc học bị khoá | bảng chung | Fallback; không gọi lại |

## 8. Mã/kết quả riêng của từng API (không phải `AppError`)

| API | Giá trị | Nghĩa |
|---|---|---|
| `openProfilePicker` | `users[i].code`: `0` / `-1` (docs; JSDoc type ghi `1` cho thất bại) | Thành công / thất bại cho từng người được chọn ⇒ chỉ tin `code === 0` |
| `openMediaPicker` (có `serverUploadUrl`) | body server `error`: `0` / khác 0 | Upload thành công / thất bại (do **server của bạn** trả) |
| `openShareSheet` | `status`: `0` huỷ, `1` đăng nhật ký, `2` gửi qua chat (docs: chuỗi; type 2.54.0: số ⇒ so sánh `String(status)`) | Không phải lỗi; `0` là user huỷ |
| `openPostFeed` | `status`: `0` huỷ, `1` đăng thành công (cùng mâu thuẫn chuỗi/số) | |
| `requestCameraPermission` / `checkZaloCameraPermission` | `userAllow: false` | User/OS chưa cho phép camera (iOS: phải vào Cài đặt thiết bị) |
| `checkZaloCameraPermission` | lỗi "chưa hỗ trợ" | Zalo cũ (thực tế là `-1404` [CHƯA XÁC MINH mã cụ thể]) |
| `addRating` | lỗi khi > 1 lần/tuần/user | Mã cụ thể: Không có trong tài liệu ⇒ bắt chung, không báo lỗi cho user |
| `getDeviceIdAsync` | `"unknown"` | Không lấy được Device ID (không ném lỗi) |
| `getContextAsync` | `null` / giá trị rỗng | Không mở từ menu chat hoặc Zalo không hỗ trợ |
| `getLocation` (môi trường dev) | `token: ""` | Không gửi backend (sẽ thành `114`) |

---

## 9. Mẫu xử lý tập trung

```ts
import { AppError, requestUpdateZalo, openPermissionSetting } from "zmp-sdk";

export type ZmpErrorKind =
  | "cancelled" | "denied" | "blocked" | "not_approved" | "unsupported"
  | "rate_limited" | "network" | "storage_full" | "bad_input" | "unknown";

export function classifyZmpError(e: unknown): ZmpErrorKind {
  const code = e instanceof AppError ? e.code : (e as { code?: number } | null)?.code;
  switch (code) {
    case -2003: case 102: return "cancelled";
    case -201: case -1401: return "denied";
    case -202: case -2002: return "blocked";
    case -1403: return "not_approved";
    case -1404: return "unsupported";
    case -203: return "rate_limited";
    case -1408: case -304: case -305: case -702: case -2004: return "network";
    case -300: case -301: return "storage_full";
    case -1400: case -2001: case -302: case -306: case -700: case -701: return "bad_input";
    default: return "unknown";
  }
}

export async function handleZmpError(e: unknown, log: (k: ZmpErrorKind, e: unknown) => void) {
  const kind = classifyZmpError(e);
  log(kind, e);
  return kind; // UI maps kind → Vietnamese message + action button
}

// Wire these to buttons the user taps; never open them automatically.
export const actionFor: Partial<Record<ZmpErrorKind, () => Promise<void>>> = {
  unsupported: () => requestUpdateZalo(),
  blocked: () => openPermissionSetting(),
};
```

Ba mã mọi luồng có gọi SDK cần xử lý riêng: **`-1403`** (thiếu duyệt — lỗi dev), **`-201`/`-202`/`-2002`** (user từ chối), **`-1404`** (Zalo cũ).

---

## 10. Mã lỗi ngoài `zmp-sdk` (tra nhanh; chi tiết ở tài liệu tương ứng)

### Checkout SDK — `checkoutSdk/errorcodes`
`0` thành công · `-2001` không có quyền truy cập (vd. `checkTransaction` order của người khác; `updateOrderStatus` sai phương thức) · `-2002` session không hợp lệ (kiểm tra Access Token) · `-2003` quá nhiều request · `-2101` **MAC sai** (so với MAC Debug; hoặc PrivateKey không thuộc Mini App đang gọi) · `-2102` body không phải JSON · `-2103` thiếu/sai tham số · `-2104` mã phương thức thanh toán Platform sai · `-2105` `resultCode` sai (hợp lệ: `-1` thất bại, `1` thành công, `2` đã hoàn tiền) · `-2201` phương thức thanh toán chưa cấu hình · `-2203` `orderId` sai · `-2204` `refundId` sai · `-2205` `transId` sai · `-2301` phương thức chưa kích hoạt · `-5000` không xác định.
Lưu ý: `-2001`, `-2002`, `-2003` của Checkout **trùng số** với mã `zmp-sdk` nhưng khác nghĩa ⇒ phân biệt theo API đã gọi.

### Open API — `openApis/errorCode`
`0` thành công · `-100` thiếu tham số bắt buộc · `-101` tham số sai · `-102` API Key sai · `-103` quá nhiều request · `-104` cần xác thực · `-107` thất bại · `-108` App ID sai · `-109` hết quota · `-110` User Id sai · `-111` app hiện không được gửi thông báo tới user này · `-112` scope sai · `-113` IP không hợp lệ · `-114` Mini App Id sai · `-115` Partner sai · `-116` Partner API Key sai · `-117` file upload vượt dung lượng.

### eKYC
Không kiểm chứng trong file này — xem `eKYC/appendix`.
