---
paths:
  - "src/services/**"
---

# Luật cho lớp `src/services/` (cầu nối `zmp-sdk` và backend)

Tra API trước khi viết: `.agents/skills/zalo-mini-app/references/api-catalog.md` (chữ ký đã đối chiếu `zmp-sdk@2.54.0`), mã lỗi: `references/error-codes.md`, quyền: `references/permissions.md`.

## `src/services/zmp/` — nơi duy nhất import `zmp-sdk` `[DỰ ÁN]`

Lý do: mock được khi chạy UI trên browser, feature-detect phiên bản ở một chỗ, chuẩn hóa lỗi tập trung.

1. **Import** `import { getUserID, authorize } from "zmp-sdk";` — `zmp-sdk` và `zmp-sdk/apis` export cùng các hàm, nhưng chỉ `zmp-sdk` export type. Thống nhất dùng `"zmp-sdk"`. `[ZALO api/* + types]`
2. **Giữ đúng bản chất API gốc**: API đồng bộ (`getSystemInfo`, `getRouteParams`, `nativeStorage.*`, `camera.takePhoto/stop`) → wrapper đồng bộ; API Promise (gồm `closeApp`, `hideKeyboard`, `setNavigationBar*`) → wrapper `async`. Tra cột "sync/async" trong `api-catalog.md`.
3. **Mọi lời gọi có `try/catch`**, map lỗi qua `classifyZmpError()` (mẫu trong `error-codes.md` §9). Ba nhóm phải xử lý ở mọi luồng có SDK:
   `-1403` thiếu Zalo duyệt quyền (lỗi cấu hình, không phải lỗi user) · `-201/-202/-2002` user từ chối · `-1404` Zalo quá cũ → `requestUpdateZalo()` khi user bấm.
4. **API có ngưỡng phiên bản**: bảo đảm `zmp-sdk` đang cài ≥ min SDK trong `api-catalog.md`; lúc chạy bắt `-1404` (Zalo quá cũ) → fallback UI; LFS → `await LFSStorage.isSupportLFS()`. Không throw làm vỡ màn hình. **Không** so `getSystemInfo().apiVersion` — đó là phiên bản SDK đóng gói trong bundle (hằng số), không phải khả năng của app Zalo trên máy. `[ZALO mã nguồn zmp-sdk]`
5. **Fallback cho browser**: phần lớn API có tag `@zaloOnly` trong type — chỉ chạy trong app Zalo (Device mode). Ở dev, `nativeStorage` âm thầm dùng `localStorage` và `getLocation` trả `token: ""` ⇒ **chạy được trên browser không chứng minh gì**. `[ZALO types]`
6. **Không log** giá trị trả về của `getAccessToken`, `getPhoneNumber`, `getLocation`, `interactToken`.
7. **Token số điện thoại / vị trí** gửi lên backend ngay (dùng 1 lần, hết hạn nhanh). Không lưu, không retry token cũ (`119`).
8. `openWebview({ url, config: { style, leftButton } })` — tùy chọn nằm trong `config` (bảng tham số phẳng trên trang docs bị sai). `openShareSheet`: dùng `type: "zmp_deep_link"`; `type: "zmp"` không còn hỗ trợ từ SDK 2.53.4. `[ZALO api/routing/openWebview, api/zalo/openShareSheet]`
9. `authorize({ scopes })` tối đa 3 scope; kết quả có key dạng `"scope.userPhonenumber"`; chỉ coi là đã cấp khi `getSetting().authSetting[scope] === true`.

## `src/services/api/` — gọi backend của bạn

- URL `https://` có domain hợp lệ (không IP, không `http://`). `[ZALO]`
- Xác thực bằng header `Authorization: Bearer <session token>`. **Không cookie, không `credentials: "include"`.** `[ZALO convert-web-app-to-mini-app]`
- Token phiên của hệ thống bạn (do backend phát sau khi xác minh với Zalo) — không phải App Secret, không phải dữ liệu Zalo thô.
- Timeout + retry có giới hạn cho lỗi mạng; không retry 4xx.
- Page/component không gọi `fetch` trực tiếp — đi qua module này. `[DỰ ÁN]`

## Lưu trữ phía client

`nativeStorage` (đồng bộ, string, 5MB, **cần khai báo quyền với Zalo**) là lựa chọn chính; `setStorage/getStorage` đã `@deprecated`; file thật → `LFSStorage` (10MB, cache bị xóa khi app khởi động lại). Không bao giờ coi storage là nguồn sự thật. `JSON.parse` dữ liệu storage luôn trong `try/catch`. → `references/storage.md`
