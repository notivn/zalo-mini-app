---
name: zmp-permission
description: Thiết kế và hiện thực luồng xin quyền trong Zalo Mini App đúng chính sách Zalo và Luật 91/2025/QH15 - phân biệt 3 tầng quyền (Zalo duyệt trước / scope runtime authorize / quyền hệ điều hành), xin đúng ngữ cảnh, màn hình giải thích, xử lý từ chối, openPermissionSetting, chuẩn bị hồ sơ khai báo quyền với Zalo. Dùng khi app cần số điện thoại, vị trí, tên và avatar, camera, ảnh, quét QR, lưu trữ, thông báo, follow OA, hoặc khi gặp lỗi -1403 / -201 / -202 / -2002. Keywords - permission, authorize, getSetting, scope, consent, xin quyền, cấp quyền.
---

# Luồng xin quyền

Tham chiếu chính: `.agents/skills/zalo-mini-app/references/permissions.md` (§2 ba tầng, §3 ma trận chính thức, §4 danh sách API cần Zalo duyệt, §7 luồng just-in-time + code mẫu, §8 mã lỗi). Pháp lý: `.agents/skills/zmp-release/references/pdpd-compliance.md`.

## 1. Xác định quyền cho từng nhu cầu

| Câu hỏi | Nếu "có" |
|---|---|
| API có trong danh sách **Zalo duyệt trước** (§4)? | Khai báo ở trang quản lý Mini App, kèm lý do + ảnh chụp luồng; thiếu → user thường gặp `-1403` |
| Cần **scope runtime** (`scope.userInfo`, `scope.userPhonenumber`, `scope.userLocation`)? | `getSetting()` trước; chỉ `authorize()` khi thiếu; tối đa 3 scope/lần |
| Cần **quyền OS** (camera...)? | `requestCameraPermission()` hoặc cơ chế API tương ứng |
| Có thể không cần quyền? | Ưu tiên: `getUserID()` / `getAccessToken()` để định danh (không cần đồng ý) thay vì xin tên/số điện thoại |

Chỉ xin quyền thực sự cần cho tính năng lõi — tối thiểu hóa dữ liệu là nghĩa vụ pháp lý, không chỉ là UX.

## 2. Trình tự bắt buộc khi user chạm vào tính năng

1. `getSetting()` → đã cấp (`=== true`) thì làm luôn.
2. Hiện **màn hình/sheet giải thích của app**: xin gì · để làm gì · lưu bao lâu · không đồng ý thì sao · link chính sách quyền riêng tư. Nút "Đồng ý" / "Để sau".
3. User đồng ý → gọi API (`authorize` / `getPhoneNumber`...).
4. Từ chối (`-201`) → chế độ suy giảm, không hỏi lại ngay. Từ chối vĩnh viễn (`-202`, `-2002`) → nút mở `openPermissionSetting()` khi user chủ động.
5. `-1403` → lỗi cấu hình (chưa được Zalo duyệt), không phải lỗi user: thông báo chung + log cho dev.

Không xin quyền / ép đăng nhập ngay khi mở app; không chặn toàn bộ app khi bị từ chối.

## 3. Hiện thực

- Wrapper SDK trong `src/services/zmp/` theo mẫu `permissions.md` §7.3 (`requestScope(scope, explain)`, `mapPermissionError()`, `openSettings()`): `getSetting()` trước, chỉ `authorize()` khi thiếu và sau khi `explain()` trả `true`.
- Component consent dùng `Sheet` / `Modal` của `zmp-ui`; chuỗi tiếng Việt rõ ràng.
- Số điện thoại / vị trí: gửi token lên backend ngay để đổi (skill `zmp-backend-security` → `auth-flow.md`).
- Lưu bằng chứng đồng ý ở backend (ai, khi nào, mục đích, phiên bản văn bản) — mẫu `ConsentRecord` ở `pdpd-compliance.md` §12.

## 4. Chuẩn bị khai báo với Zalo

Liệt kê cho người dùng: tên quyền theo bảng `permissions.md` §3 · lý do sử dụng (1–2 câu, gắn với tính năng) · ảnh chụp màn hình giải thích + nơi dùng. Khai báo **ngay từ bản Testing đầu tiên gửi duyệt** (quyền được xét cùng phiên bản) — `zmp-release/references/publish-flow.md` §5; mẫu nội dung từng trường: `review-checklist.md` §F (bảng "Chuẩn bị hồ sơ khai báo quyền").

## 5. Kiểm chứng

`npm run typecheck` · `node .agents/scripts/zmp-check.mjs src` · nhắc người dùng test trong Zalo cả 3 nhánh: đồng ý, từ chối, từ chối vĩnh viễn — ở Device mode/bản Testing (tài khoản Developer/Admin, không lộ `-1403`), rồi lặp lại bằng **tài khoản Zalo thường** trên bản Live ngay sau publish để chắc quyền đã được duyệt.
