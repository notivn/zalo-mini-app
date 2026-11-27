---
name: zmp-api
description: Tích hợp một API zmp-sdk vào lớp wrapper src/services/zmp/ đúng chuẩn - tra chữ ký và min SDK, xác định quyền (Zalo duyệt / scope / OS), try/catch theo mã lỗi thật, feature-detect, fallback cho browser. Dùng khi người dùng muốn dùng một khả năng của Zalo - lấy thông tin user, số điện thoại, vị trí, camera, quét QR, chọn ảnh, lưu trữ, chia sẻ, follow OA, mở Mini App khác, mở web, thông báo, sự kiện vòng đời. Keywords - zmp-sdk, getUserInfo, getPhoneNumber, getLocation, scanQRCode, openMediaPicker, nativeStorage, openShareSheet, followOA, openWebview.
---

# Tích hợp một API zmp-sdk

Nếu có subagent `zmp-api-expert` thì giao việc; nếu không, làm theo các bước dưới.

## 1. Tra cứu (không viết theo trí nhớ)

Trong `.agents/skills/zalo-mini-app/references/`:
- `api-catalog.md` → chữ ký, kiểu trả về, sync/async, min SDK, `@zaloOnly`.
- `permissions.md` → cần **Zalo duyệt trước**? cần **scope** (`authorize`)? cần **quyền OS**?
- `error-codes.md` → mã lỗi API đó trả về.
- Mâu thuẫn docs ↔ type → `node_modules/zmp-sdk/**/*.d.ts` của phiên bản đang cài thắng.

Ghi lại 5 dòng: import · chữ ký · min SDK · quyền 3 tầng · mã lỗi cần xử lý.

## 2. Viết wrapper

- File theo nhóm trong `src/services/zmp/`; import từ `"zmp-sdk"`; kiểu trả về tường minh; giữ sync/async như API gốc.
- `try/catch` → `classifyZmpError()`; xử lý `-1403`, `-201/-202/-2002`, `-1404` + nhánh chung.
- Phiên bản: min SDK ⇒ `zmp-sdk` đã cài phải ≥ mức đó (`npm ls zmp-sdk`; thiếu → hỏi người dùng trước khi nâng). `getSystemInfo().apiVersion` chỉ là phiên bản SDK **đóng gói trong bundle** (hằng số — đã đọc mã nguồn `zmp-sdk@2.54.0`), không dùng để feature-detect lúc chạy. Yêu cầu phiên bản **app Zalo** (`@minimumVersion Zalo iOS/Android` trong type) ⇒ bắt `-1404` → fallback / `requestUpdateZalo()` khi user bấm; LFS → `isSupportLFS()`.
- Fallback browser (mock hoặc trạng thái "chỉ hoạt động trong Zalo").
- API trả token (số điện thoại, vị trí) → trả token để gửi ngay lên backend; không log.
- Cần quyền → wrapper không tự xin; UI gọi luồng consent (`/zmp-permission`).

## 3. Kiểm chứng

```bash
npm run typecheck   # = tsc --noEmit; thiếu script/typescript → zmp-doctor §1
node .agents/scripts/zmp-check.mjs src/services
```

## 4. Báo cáo

- Wrapper đã thêm + cách dùng.
- **Quyền cần khai báo ở trang quản lý Mini App** (nếu API cần Zalo duyệt) — khai báo ngay từ bản Testing đầu tiên gửi duyệt.
- Phải test trong app Zalo (Device mode `zmp start -D`). Lưu ý: Device mode và bản Development/Testing chỉ mở bằng tài khoản Developer/Admin — tài khoản này bỏ qua kiểm tra quyền nên **không phát hiện được `-1403`**; phải khai báo quyền đầy đủ và test lại bằng **tài khoản Zalo thường** trên bản Live ngay sau publish.
