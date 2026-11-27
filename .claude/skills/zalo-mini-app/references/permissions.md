# Quyền trong Zalo Mini App — mô hình 3 tầng, ma trận chính thức, luồng xin quyền

Mục đích: biết API nào cần Zalo duyệt trước, API nào cần user đồng ý lúc chạy, cách xin đúng (just-in-time) và cách xử lý khi bị từ chối.

Nguồn (`https://docs.zaloplatforms.com/docs/MA/` + đường dẫn): `intro/request-permission`, `intro/getting-started/frequently-solved-issues` (mục "Lỗi chỉ xảy ra với người dùng ngoài tập Developer/Admin"), `api/intro`, `api/user/authorization/authorize`, `api/user/setting/getSetting`, `api/user/user-information/{getPhoneNumber,getUserInfo,getAccessToken}`, `api/location/getLocation`, `api/zalo/{followOA,interactOA}`, `api/media/camera/{requestCameraPermission,checkZaloCameraPermission}`, `api/permission/{openPermissionSetting,requestSendNotification}`, `api/errorCode`, `openApis/partner/apis/appPermission`. Thẻ `@requirePermission` / `@zaloOnly` trong type definitions `zmp-sdk@2.54.0`.
Kiểm chứng: 2026-11-27 (các trang ghi "Cập nhật lần cuối: 9/11/2026").

---

## 1. Cái bẫy số 1: Developer/Admin không bị kiểm tra quyền

> [ZALO] FSI: *"Việc không xin các quyền này sẽ gây ra lỗi khi người dùng ngoài tập Developer/Admin sử dụng Mini App của bạn. Riêng đối với người dùng là Developer/Admin của Mini App, để phục vụ cho việc tích hợp, tất cả những API trên đều có thể được sử dụng."*
> [ZALO] `api/intro`: *"Với tài khoản là Admin của Ứng dụng, bạn có thể sử dụng toàn bộ các API trong quá trình phát triển ứng dụng mà không cần đợi xét duyệt."*

Hệ quả: dev test thấy chạy, lên Live thì user thật nhận `-1403`.
⇒ Bản Development/Testing **chỉ mở được bằng tài khoản Developer/Admin** (FSI: *"Trang này không tìm thấy hoặc không hợp lệ"*), nên **không thể** test bằng tài khoản thường trước khi phát hành. Quy trình đúng:
1. Test chức năng trên Development/Testing bằng tài khoản Developer/Admin (lưu ý: các tài khoản này không bao giờ gặp `-1403`).
2. Khai báo **mọi** quyền ở §4 ngay trong **cùng bản Testing gửi duyệt** (quyền được xét cùng phiên bản).
3. **Ngay sau khi publish**, mở bản Live bằng một **tài khoản Zalo thường** và chạy lại các luồng dùng API cần quyền; gặp `-1403` ⇒ quyền chưa được duyệt — bổ sung khai báo và gửi duyệt lại. [KHUYẾN NGHỊ: lên Live sớm một bản nhỏ để kiểm tra quyền]

---

## 2. Ba tầng quyền độc lập

| Tầng | Ai cho phép | Cách có | Thiếu thì | Sửa bằng |
|---|---|---|---|---|
| **A. Zalo duyệt trước** | Bộ phận kiểm duyệt Zalo | Khai báo tại Mini App Center ("Quyền Mini App" / "Quản lý > Quản lý quyền") hoặc Open API `appPermission`; *"Bộ phận kiểm duyệt sẽ xét duyệt yêu cầu cấp quyền khi xét duyệt phiên bản mới."* | `-1403` (chỉ với user ngoài Developer/Admin) | Cấu hình + gửi duyệt, **không sửa bằng code** |
| **B. User đồng ý (scope)** | User, qua popup của Zalo | `authorize({ scopes })` hoặc popup tự hiện khi gọi API (`getPhoneNumber`, `getLocation`, `getUserInfo({autoRequestPermission:true})`) | `-201`, `-202`, `-2002`, `-1401` | UX: giải thích, cho dùng tiếp ở mức suy giảm, `openPermissionSetting()` |
| **C. Hệ điều hành** | User, qua popup iOS/Android | `requestCameraPermission()` | `userAllow: false` | Hướng dẫn vào Cài đặt thiết bị (iOS không hỏi lại) |

Một API có thể cần cả ba tầng (vd. camera: A + C; số điện thoại: A + B).
Phân biệt: **`-1403` = lỗi của dev (thiếu duyệt)**; **`-201` = lựa chọn của user**. Hai mã này phải dẫn tới hai nhánh xử lý khác nhau.

---

## 3. Ma trận quyền chính thức — `intro/request-permission`

Cột gốc "Cần cho phép từ" chỉ có 3 giá trị: `Mặc định`, `Zalo`, `Zalo & User`. Docs **không** nối tên quyền với tên API; cột "API (suy ra)" là suy luận từ mô tả [KHUYẾN NGHỊ — đối chiếu với danh sách quyền thực tế trong Mini App Center].

4 nhóm quyền: **User Device Permission** (thiết bị: location, camera...), **User Information Permission** (*"chỉ có hiệu lực trong một khoảng thời gian. Quá thời gian này, các quyền sẽ được thu hồi. Zalo Mini App cung cấp tính năng để User ghi nhớ lựa chọn."*), **Zalo Permission**, **Mini App Permission**.

| Nhóm | Quyền | Mô tả (nguyên văn) | Cần cho phép từ | API (suy ra) |
|---|---|---|---|---|
| Device | Mở màn hình cuộc gọi Native | Cho phép ứng dụng mở màn hình cuộc gọi native có thể tuỳ chỉnh số điện thoại | Mặc định | `openPhone` |
| Device | Mở màn hình tin nhắn Native | Cho phép ứng dụng mở màn hình tin nhắn native có thể tuỳ chỉnh nội dung | Mặc định | `openSMS` |
| Device | **Shortcut** | Cho phép ứng dụng tạo lối tắt trên màn hình điện thoại | **Zalo** | `createShortcut` |
| Device | Hiển thị toast | Cho phép ứng dụng hiển thị toast trên màn hình | Mặc định | `showToast` |
| Device | **Lấy thông tin network device** | Cho phép ứng dụng lấy thông tin network của device | **Zalo** | `getNetworkType` (có thể cả `onNetworkStatusChange`) |
| Device | **Giữ màn hình luôn bật** | Cho phép ứng dụng giữ cho màn hình luôn bật | **Zalo** | `keepScreen` |
| Device | **Sử dụng native storage** | Cho phép ứng dụng sử dụng Native Storage của Zalo App để caching dữ liệu | **Zalo** | `nativeStorage.*` |
| Device | **Lưu ảnh vào điện thoại** | Lưu ảnh vào thư viện ảnh của điện thoại | **Zalo** | `saveImageToGallery` |
| Device | Ẩn bàn phím | Cho phép ứng dụng ẩn bàn phím | Mặc định | `hideKeyboard` |
| Device | **Rung** | Kích hoạt chế độ rung trên thiết bị | **Zalo** | `vibrate` |
| Device | **Vị trí** | Cho phép ứng dụng lấy thông tin vị trí hiện tại của người dùng | **Zalo & User** | `getLocation` |
| Device | **Camera** | Cho phép ứng dụng yêu cầu device cấp quyền truy cập camera | **Zalo** | `requestCameraPermission` (có thể cả `createCameraContext`) |
| Information | **Số điện thoại** | Lấy thông tin số điện thoại của người dùng. Popup xin cấp quyền sẽ hiển thị sau khi gọi API. | **Zalo & User** | `getPhoneNumber` |
| Zalo | Mở giao diện chia sẻ lên nhật ký Zalo | Chia sẻ thông tin lên nhật ký Zalo | Mặc định | `openPostFeed` |
| Zalo | **Mở Scan QR Code trên Zalo** | Mở tính năng quét QR Code của Zalo và trả về kết quả | **Zalo** | `scanQRCode` |
| Zalo | Mở màn hình Share với bạn bè trên Zalo | Chia sẻ thông tin với bạn bè Zalo | Mặc định | `openShareSheet` |
| Zalo | Hiển thị QR OA | Hiển thị QR code của Official Account | Mặc định | `viewOAQr` |
| Zalo | Yêu cầu theo dõi/bỏ theo dõi OA | Hiển thị giao diện yêu cầu theo dõi hoặc bỏ theo dõi OA | Mặc định | `followOA`, `unfollowOA` |
| Zalo | Màn hình chọn bạn bè trên Zalo | Trả về danh sách những người được chọn | Mặc định | `openProfilePicker` |
| Zalo | Mở profile User or OA | Mở màn hình profile của User hoặc OA | Mặc định | `openProfile` |
| Zalo | Mở cửa sổ chat trên Zalo | Mở cửa sổ chat với User hoặc OA | Mặc định | `openChat` |
| Mini App | Thay đổi màu của navigation bar | Thay đổi màu navigation bar | Mặc định | `setNavigationBarColor`, `configAppView` |
| Mini App | Thay đổi title trên Navigation bar | Thay đổi title trên thanh navigation của Zalo App | Mặc định | `setNavigationBarTitle` |
| Mini App | Yêu cầu mở Mini App | Mở Mini App khác | Mặc định | `openMiniApp` |
| Mini App | Yêu cầu đóng Mini App | Đóng Mini App | Mặc định | `closeApp` |

Ghi chú: nhóm Information chỉ có dòng "Số điện thoại"; không có dòng cho tên/avatar dù `scope.userInfo` tồn tại (tên/avatar chỉ cần tầng B).

---

## 4. Danh sách API cần Zalo duyệt trước (tầng A) — hợp nhất 3 nguồn

Ba nguồn chính thức **không trùng nhau**. Bảng dưới ghi rõ nguồn nào nói gì. Quy tắc áp dụng: **khai báo xin duyệt cho mọi API có ít nhất một nguồn đánh dấu** (rẻ hơn nhiều so với mất một vòng duyệt).

| API | Bảng `request-permission` | FSI (danh sách "như") | Types `@requirePermission` | Kết luận |
|---|:---:|:---:|:---:|---|
| `getPhoneNumber` | Zalo & User | có | có | **Duyệt + Scope** |
| `getLocation` | Zalo & User | có | có | **Duyệt + Scope** |
| `openMediaPicker` | — (không có dòng) | có | có | **Duyệt** |
| `requestCameraPermission` | Zalo ("Camera") | có | — | **Duyệt** (+ OS) |
| `keepScreen` | Zalo | có | có | **Duyệt** |
| `nativeStorage.*` | Zalo | có ("Nhóm API Native Storage") | — | **Duyệt** |
| `vibrate` | Zalo | — | có | **Duyệt** |
| `createShortcut` | Zalo | — | — | **Duyệt** |
| `saveImageToGallery` | Zalo | — | — | **Duyệt** |
| `getNetworkType` | Zalo | — | — | **Duyệt** |
| `scanQRCode` | Zalo | — | — | **Duyệt** |
| `saveVideoToGallery` | — | — | có | **Duyệt** (chỉ types nói) |
| `downloadFile` | — | — | có | **Duyệt** (chỉ types nói) |
| `createCameraContext` | — | — | — | [CHƯA XÁC MINH] dùng camera thật; khai báo quyền "Camera" nếu dùng |
| `onNetworkStatusChange` | — | — | — | [CHƯA XÁC MINH] có thể thuộc quyền "network device" |

Tổng: **13 API/nhóm** chắc chắn cần khai báo (11 theo bảng quyền + FSI, 2 chỉ theo types), cộng 2 trường hợp chưa xác minh.
Cách xác nhận danh sách thật cho Mini App của bạn: mở mục "Quyền Mini App" trong Mini App Center, hoặc gọi Open API "Lấy danh sách Permission" (`openApis/partner/apis/appPermission`) — trả mọi quyền của hệ thống kèm `status` của app: `UNREGISTERED` → `WAITING_APPROVAL` → `APPROVED`.

`getUserID`, `getAccessToken`, `getSetting`, `openPermissionSetting` **không cần quyền** — ưu tiên `getUserID`/`getAccessToken` để định danh user.

---

## 5. Tầng B — scope runtime

| Scope | API tương ứng | `authorize()` nhận? | `getSetting()` trả? |
|---|---|:---:|:---:|
| `scope.userInfo` | `getUserInfo` (tên, avatar) | có (mặc định khi không truyền `scopes`) | có |
| `scope.userLocation` | `getLocation` | có | có |
| `scope.userPhonenumber` | `getPhoneNumber` | có | có |
| `scope.camera` | `createCameraContext` | **không** | có |
| `scope.micro` | `createCameraContext` | **không** | có |
| `scope.userFriends` | — | chỉ có trong types, không có docs | chỉ types |

[ZALO] `authorize`:
- *"hỗ trợ xin tối đa 3 quyền (đã bao gồm quyền Thông tin user)"*.
- Khi API cần scope được gọi: chưa quyết định ⇒ popup; đã đồng ý ⇒ gọi thẳng; *"Nếu người dùng từ chối cho phép, callback lỗi sẽ được trả về."*
- *"Sau khi user đồng ý hoặc từ chối cấp quyền, trạng thái cấp quyền sẽ được ghi nhận và đồng bộ cho những lần sử dụng sau này."*
- Best practices: *"Chỉ khởi tạo yêu cầu cấp quyền khi cần thiết, giải thích rõ ràng lý do..."*; *"Sử dụng API `getSetting` trước để lấy trạng thái cho phép hiện tại của người dùng, sau đó yêu cầu xin cấp thêm các quyền còn thiếu."*
- `getSetting`: *"Với các scope có giá trị trả về là `true`, tương ứng với việc người dùng đã cấp quyền"*. Ý nghĩa của `false` so với "không có key" **không có trong tài liệu** ⇒ chỉ tin `=== true`.

Camera/micro: đọc trạng thái bằng `getSetting()` (`scope.camera`, `scope.micro`) hoặc `checkZaloCameraPermission()`; **xin** bằng `requestCameraPermission()`. Đừng truyền `scope.camera` vào `authorize()` (types không cho phép).

Các popup đồng ý khác (không qua `authorize`): `followOA` / `interactOA` (từ chối ⇒ `-201`), `requestSendNotification`, `getUserInfo({ autoRequestPermission: true })`.

---

## 6. Quy trình xin Zalo duyệt (tầng A)

[ZALO] `intro/request-permission`:
1. Mini App Center → mục **Quyền Mini App**.
2. Chọn quyền muốn xin.
3. Mô tả lý do & hình ảnh minh hoạ.
4. (Tuỳ chọn) Nhập nội dung mô tả quyền **hiển thị cho người dùng**.
5. Gửi xét duyệt.
6. Kết quả báo qua OA & Mini App Center.
> TIP: *"Nhà phát triển vui lòng mô tả rõ lý do & hình ảnh để bộ phận xét duyệt xử lý nhanh hơn."*

FSI gọi chỗ này là *"Bước 1 trong lúc gửi xét duyệt phiên bản, hoặc mục Quản lý > Quản lý quyền"* — cùng chức năng, khác nhãn.

Open API `appPermission` (dành cho đối tác dùng Open API, server-side): lấy danh sách quyền + trạng thái; đăng ký một/nhiều quyền với `permissionId`, `consentText` (nội dung consent hiển thị cho người dùng) và `note`; có thể thành công một phần (`successPermissions`).

Thời gian xét duyệt: Không có trong tài liệu.
[KHUYẾN NGHỊ] Quyền được xét **cùng lúc với duyệt phiên bản** ⇒ khai báo ngay từ bản đầu tiên gửi duyệt có dùng API đó, không để tới phút chót.

---

## 7. Luồng xin quyền đúng (just-in-time)

### 7.1 Yêu cầu từ Zalo
- [ZALO] `intro/request-permission`: *"Các quyền nên được xin đúng ngữ cảnh sử dụng."* *"Khi mới vào Mini App, chỉ xin các quyền thực sự cần thiết và ảnh hưởng đến các tính năng lõi."*
- [ZALO] `getPhoneNumber` / `getLocation` / `followOA` / `interactOA` (chính sách điều 3.3.4): *"Nhà phát triển cần giải thích rõ ràng và trực quan mục đích xin quyền..."*; SĐT chỉ cho một số tính năng ⇒ *"Chỉ nên yêu cầu... khi người dùng bắt đầu sử dụng các tính năng đó như khi tiến hành đặt hàng, đăng ký tham sự kiện..."*; SĐT bắt buộc để dùng app ⇒ *"cần hiển thị UI Onboarding giải thích cụ thể lý do"*; *"chúng tôi sẽ từ chối xét duyệt cho những Mini App có luồng xin cấp quyền chưa rõ ràng, không nêu được mục đích xin quyền đến người dùng."*

### 7.2 Trình tự [KHUYẾN NGHỊ, dựa trên các trích dẫn trên]
1. User bấm vào tính năng cần quyền (không xin ở màn hình đầu nếu không phải tính năng lõi).
2. `getSetting()` — đã `true` ⇒ gọi API luôn, không làm phiền.
3. Màn hình giải thích **của app**: cần gì, để làm gì, không cho thì sao; nút "Tiếp tục" / "Để sau".
4. `authorize({ scopes: [scope] })` (hoặc gọi thẳng API, popup tự hiện).
5. Từ chối ⇒ app vẫn chạy ở mức suy giảm (nhập SĐT thủ công, chọn địa chỉ tay...), có lối xin lại **trong ngữ cảnh**.
6. Bị chặn hẳn (`-202`/`-2002`, hoặc gọi lại mà không còn popup) ⇒ nút mở `openPermissionSetting()`.
7. `-1403` ⇒ không phải lỗi user: log + thông báo chung; sửa ở Mini App Center.

### 7.3 Ví dụ TypeScript

Tách lớp theo luật 13 của `AGENTS.md`: chỉ `src/services/zmp/` import `zmp-sdk`; chỉ `src/services/api/` gọi `fetch`; component chỉ gọi hai lớp này.

```ts
// src/services/zmp/consent.ts — zmp-sdk layer
import { getSetting, authorize, openPermissionSetting, requestUpdateZalo, AppError } from "zmp-sdk";

export type UserScope = "scope.userInfo" | "scope.userLocation" | "scope.userPhonenumber";
export type ConsentStatus = "granted" | "dismissed" | "denied" | "blocked" | "not_approved" | "unsupported" | "error";

export const errorCode = (e: unknown): number | undefined =>
  e instanceof AppError ? e.code : (e as { code?: number } | null)?.code;

export function mapPermissionError(e: unknown): ConsentStatus {
  switch (errorCode(e)) {
    case -201: return "denied";          // declined this time; may ask again later, in context
    case -202:                           // declined + "don't ask again"
    case -2002: return "blocked";        // declined earlier and does not want to be asked
    case -1403: return "not_approved";   // Zalo approval missing (dev config) — not a user choice
    case -1404: return "unsupported";    // Zalo app too old
    default: return "error";
  }
}

/** Just-in-time consent for one scope. `explain` shows the app's own explanation UI and resolves true on "Continue". */
export async function requestScope(scope: UserScope, explain: () => Promise<boolean>): Promise<ConsentStatus> {
  try {
    const { authSetting } = await getSetting();
    if (authSetting[scope] === true) return "granted";
    if (!(await explain())) return "dismissed";
    const result = await authorize({ scopes: [scope] });
    return result[scope] === true ? "granted" : "denied";
  } catch (e) {
    return mapPermissionError(e);
  }
}

export const openSettings = () => openPermissionSetting().catch(() => undefined);
export const updateZalo = () => requestUpdateZalo().catch(() => undefined);
```

```ts
// src/services/zmp/auth.ts — zmp-sdk layer (same shape as zmp-backend-security/references/auth-flow.md)
import { getAccessToken, getPhoneNumber } from "zmp-sdk";

export const zaloAccessToken = (): Promise<string> => getAccessToken();

/** One-time phone token (expires in 2 minutes), or null when the user denied / dev env returned "". */
export async function requestPhoneToken(): Promise<string | null> {
  try {
    const { token } = await getPhoneNumber();
    return token || null;
  } catch (err) {
    const code = (err as { code?: number }).code;
    if (code === -201 || code === -202 || code === -2002) return null; // user denied
    throw err; // -1403 / -1404 / others → caller maps with mapPermissionError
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

```tsx
// src/features/checkout/SharePhoneButton.tsx — UI only, no zmp-sdk / fetch here
import { useState } from "react";
import { requestScope, mapPermissionError, openSettings, updateZalo, type ConsentStatus } from "@/services/zmp/consent";
import { requestPhoneToken } from "@/services/zmp/auth";
import { exchangePhoneToken } from "@/services/api/phone";
import { confirmSheet } from "@/ui/confirmSheet"; // your own modal returning Promise<boolean>

export function SharePhoneButton({ onPhone }: { onPhone: (phone: string) => void }) {
  const [status, setStatus] = useState<ConsentStatus | null>(null);

  async function handleClick() {
    let s = await requestScope("scope.userPhonenumber", () =>
      confirmSheet({
        title: "Chia sẻ số điện thoại",
        body: "Số điện thoại dùng để shop xác nhận và giao đơn hàng này. Bạn có thể nhập tay nếu không muốn chia sẻ.",
      }),
    );
    if (s === "granted") {
      try {
        const code = await requestPhoneToken();
        if (!code) s = "denied"; // declined, or empty token in dev/browser
        else onPhone(await exchangePhoneToken(code));
      } catch (e) {
        s = mapPermissionError(e);
      }
    }
    setStatus(s);
  }

  return (
    <div>
      <button onClick={handleClick}>Dùng số điện thoại Zalo</button>
      {(status === "denied" || status === "dismissed") && <p>Bạn có thể nhập số điện thoại thủ công bên dưới.</p>}
      {status === "blocked" && <button onClick={openSettings}>Mở cài đặt quyền của Mini App</button>}
      {status === "unsupported" && <button onClick={updateZalo}>Cập nhật Zalo để dùng tính năng này</button>}
      {(status === "not_approved" || status === "error") && <p>Tính năng tạm thời không khả dụng. Vui lòng nhập số điện thoại thủ công.</p>}
    </div>
  );
}
```

Ghi chú về mẫu:
- `VITE_API_BASE_URL` (trong `apiRequest` của `client.ts` chuẩn — skill `zmp-scaffold` §3), `confirmSheet`, endpoint `/me/phone` là của dự án bạn — thay cho phù hợp. Chuỗi hiển thị nên gom vào `src/i18n/`.
- Backend phải đổi token ngay (hết hạn 2 phút, dùng 1 lần; `119` = đã dùng). Không bao giờ để `secret_key` ở client.
- Camera: thay `requestScope` bằng `requestCameraPermission()`; `userAllow: false` trên iOS ⇒ hướng dẫn vào **Cài đặt thiết bị** (Zalo không hỏi lại).

---

## 8. Mã lỗi liên quan quyền

| Mã | Nghĩa (`api/errorCode`) | Xử lý |
|---|---|---|
| `-1403` | *"Bạn cần xin cấp quyền tại trang Quản lý ứng dụng."* (message tiếng Anh bị cắt cụt trên docs: "You don") | Lỗi cấu hình. Khai báo quyền ở Mini App Center. Không retry, không hỏi user |
| `-201` | *"Người dùng đã từ chối cấp quyền truy cập."* | Suy giảm tính năng; cho xin lại trong ngữ cảnh |
| `-202` | *"Người dùng từ chối cấp quyền và chọn không hỏi lại lần sau."* | Không popup nữa; nút `openPermissionSetting()` |
| `-2002` | *"Người dùng đã từ chối cấp quyền trước đó và không muốn hỏi lại."* | Như `-202` |
| `-1401` | *"Người dùng chưa cấp thông tin xác thực."* (`getUserInfo`: từ chối tên + avatar) | Tiếp tục với `getUserID()`; xin `scope.userInfo` khi thật cần |
| `-1404` | API không hỗ trợ ở phiên bản Zalo này | `requestUpdateZalo()` + fallback |

Đầy đủ: [`error-codes.md`](error-codes.md).

---

## 9. Mâu thuẫn trong tài liệu (và cách xử lý)

| # | Mâu thuẫn | Chọn theo | Lý do |
|---|---|---|---|
| 1 | Danh sách API cần duyệt: bảng quyền (10 dòng `Zalo`/`Zalo & User`) ≠ FSI (6 mục, có `openMediaPicker` không có trong bảng) ≠ types `@requirePermission` (7 API, có `saveVideoToGallery`, `downloadFile`; thiếu `saveImageToGallery`, `scanQRCode`...) | **Hợp** cả ba (§4) | Thiếu duyệt ⇒ `-1403` ở Live, tốn một vòng duyệt |
| 2 | `api/intro`: chỉ "Admin" dùng được mọi API khi chưa duyệt; FSI: "Developer/Admin" | FSI (Developer/Admin) | FSI mô tả cụ thể hơn; dù sao cũng phải kiểm tra lại trên bản Live bằng tài khoản thường (§1) |
| 3 | `getSetting` liệt kê `scope.camera`/`scope.micro`; `authorize` chỉ nhận 3 scope | Xin camera bằng `requestCameraPermission()` | Types của `authorize` không có hai scope này |
| 4 | Bảng "Scopes" (kết quả) của `authorize` ghi key `userInfo`...; ví dụ + types dùng `"scope.userInfo"`... | `"scope.*"` | Types là hợp đồng thực tế |
| 5 | Tên menu: "Quyền Mini App" (`request-permission`) vs "Quản lý > Quản lý quyền" (FSI) | Cả hai | Cùng chức năng, nhãn UI khác |
| 6 | `openPermissionSetting` min SDK 2.27.0 (trang) vs 2.27.1 (types) | 2.27.1 | Lấy mốc an toàn hơn |
| 7 | `getUserInfo` viện dẫn NĐ 13/2023/NĐ-CP (hết hiệu lực 01/01/2026) | Vẫn xin đồng ý | [LUẬT] Luật BVDLCN 91/2025/QH15 + NĐ 356/2025/NĐ-CP hiệu lực 01/01/2026; nghĩa vụ đồng ý không đổi — chi tiết ở tài liệu pháp lý |

---

## 10. Checklist trước khi phát hành

- [ ] Liệt kê mọi API `zmp-sdk` đang dùng; đối chiếu §4.
- [ ] Mọi API ở §4 đã khai báo trong Mini App Center và có trạng thái **đã duyệt** (`APPROVED`).
- [ ] Đã nhập mô tả lý do + ảnh cho từng quyền; (tuỳ chọn) nội dung mô tả hiển thị cho user.
- [ ] Quyền khai báo trong **cùng bản Testing gửi duyệt**; lên lịch kiểm tra lại bằng **tài khoản Zalo thường trên bản Live ngay sau publish** (bản Dev/Testing không mở được bằng tài khoản thường — §1).
- [ ] `getSetting()` trước `authorize()`; không xin quyền không thuộc tính năng lõi ở màn hình đầu.
- [ ] Có màn hình giải thích của app trước popup (chính sách 3.3.4).
- [ ] Từ chối ⇒ app vẫn dùng được (nhập tay, chế độ khách).
- [ ] `-1403` xử lý khác `-201`; có nút `openPermissionSetting()` khi bị chặn.
- [ ] Token phone/location đổi ở backend ngay, không log, không retry token cũ.

## 11. Docs không nói — đừng đoán
1. Thời gian xét duyệt quyền.
2. Ý nghĩa `authSetting[scope] === false` so với không có key.
3. Sau khi user từ chối, gọi lại `authorize()` có hiện popup không (docs chỉ nói "callback lỗi sẽ được trả về") — [CHƯA XÁC MINH], vì vậy luôn có nút `openPermissionSetting()`.
4. Thời hạn hiệu lực của nhóm User Information Permission ("chỉ có hiệu lực trong một khoảng thời gian") — không có con số.
5. `createCameraContext`, `onNetworkStatusChange`, `chooseImage` có cần duyệt không.
