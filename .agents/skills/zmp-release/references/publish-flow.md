# Quy trình phát hành Zalo Mini App — deploy → gửi duyệt → publish

Mục đích: tra cứu vòng đời phiên bản, lệnh deploy, thời điểm khai báo quyền, gửi duyệt, publish, cập nhật/rollback, quota và giới hạn dung lượng.

Nguồn:
- `/docs/MA/intro/overview`, `/docs/MA/intro/getting-started`, `/docs/MA/intro/public-mini-program`, `/docs/MA/intro/censorship-overview`, `/docs/MA/intro/request-permission` (cập nhật 9/11/2026)
- `/docs/MA/devtools/cli/deploy`, `/docs/MA/devtools/ext/deploy` (9/11/2026)
- `/docs/MA/intro/getting-started/frequently-solved-issues` (9/11/2026)
- `/docs/MA/openApis/partner/apis/{deployMiniApp,listVersions,requestPublishMiniApp,publishMiniApp,appPermission}`, `/docs/MA/openApis/partner/webhook/eventReviewMiniApp`
- Chính sách kiểm duyệt: `https://miniapp.zaloplatforms.com/documents/zalo-mini-app-censorship-policy/` (mục 9)
- Điều khoản sử dụng (Thỏa thuận chương trình): `https://miniapp.zaloplatforms.com/documents/zalo-mini-app-developer-program-agreement/` (cập nhật 25/09/2026)

Kiểm chứng: 2026-11-27

---

## 1. Tổng quan 8 bước (Hình 2.1 trong `intro/overview`) [ZALO]

| Bước | Ai | Việc | Ghi chú |
|---|---|---|---|
| 1 | Merchant | Chuẩn bị tài khoản Zalo của **người đại diện pháp luật** | |
| 2 | Merchant | Tạo Zalo App tại `developers.zalo.me` | Một Zalo App chứa được nhiều Mini App |
| 3 | Merchant | Tạo Mini App tại `mini.zalo.me/developers` | Nhận **Mini App ID** |
| 4 | Merchant | Phát triển + **Xác thực Mini App** (KYB) | Xác thực "không cản trở việc xây dựng" nhưng **bắt buộc trước khi phát hành** (`intro/getting-started`) |
| 5 | Merchant | Nộp phiên bản + tài liệu xác thực | |
| 6 | Zalo | Kiểm duyệt KYB + phiên bản | **SLA 3 ngày làm việc** |
| 7 | Zalo | Trả kết quả **qua OA** | Bị từ chối → sửa → nộp lại bước 5 |
| 8 | Merchant | Phát hành (Publish) | |

Thông tin cần chọn đúng **ngay khi tạo** (đổi sau phải tạo ticket chờ kiểm duyệt): tên, mô tả, logo, banner, loại hình sở hữu, danh mục ứng dụng (`intro/getting-started`, khối "Thay đổi thông tin sau khi tạo Mini App") [ZALO].

## 2. Xác thực (KYB) — điều kiện tiên quyết để gửi duyệt [ZALO]

`intro/public-mini-program`: "Mini App phải hoàn tất xác thực trước khi gửi yêu cầu xét duyệt."

| Phương thức | Điều kiện | Hồ sơ | Thời gian xử lý |
|---|---|---|---|
| A — Qua OA đã xác thực (khuyến nghị nếu có OA) | Doanh nghiệp có OA đã xác thực chính chủ | Chỉ thêm giấy phép con nếu ngành kinh doanh có điều kiện | 03 ngày làm việc |
| B — Nộp tài liệu | Chưa có OA / OA chưa xác thực | Bộ KYB: ĐKKD, giấy tờ sở hữu thương hiệu, thông tin đại diện pháp luật & email | 03–05 ngày làm việc từ khi đủ hồ sơ |

- Áp dụng từ 15/10/2025 cho mọi Mini App; ngành có điều kiện (y tế, dược, mỹ phẩm, TPCN, tài chính, giáo dục, BĐS, F&B, vận tải, du lịch, viễn thông, rượu, vàng…) phải nộp thêm giấy phép con — danh sách tại `.../developer-program-agreement/mini-app-verification/` (cập nhật 4/12/2025) [ZALO].
- Cơ quan nhà nước/đơn vị sự nghiệp: xác thực bằng OA cơ quan nhà nước/tiện ích công [ZALO].
- Có Open API cho đối tác: `openApis/partner/kyb/*` (submitBusinessDocuments, submitOwnerDocuments, uploadDocumentFile, listPermits…) — chỉ dùng nếu bạn là đối tác tích hợp [ZALO].

## 3. Vòng đời phiên bản

| Trạng thái (console) | Giá trị API `VersionStatus` | Đặc điểm | Nguồn |
|---|---|---|---|
| Development | `DEVELOPMENT` | Không hiện trong Quản lý phiên bản; **mỗi lần deploy ghi đè** bản Development trước | [ZALO] `devtools/cli/deploy` |
| Testing | `TESTING` | Được đánh số, lưu trữ, hiện trong Quản lý phiên bản; **chỉ bản Testing mới gửi duyệt được** | [ZALO] `devtools/cli/deploy`, `intro/public-mini-program` |
| Chờ xét duyệt | `WAITING_APPROVAL` | Sau khi gửi yêu cầu xét duyệt | [ZALO] |
| Bị từ chối | `REJECTED` | Lý do gửi qua OA + Mini App Center (và webhook `versions.review.done`, `status: -1`, `description`) | [ZALO] `openApis/partner/webhook/eventReviewMiniApp` |
| Đã duyệt | `READY_TO_PRODUCTION` | Có thể bấm **Publish** | [ZALO] `openApis/partner/apis/listVersions` |
| Live | `PRODUCTION` | Đang phân phối cho người dùng | [ZALO] |

Ai mở được bản nào [ZALO] `frequently-solved-issues`:
- Bản Development/Testing chỉ mở được bằng tài khoản trong tập **Developer/Admin**; tài khoản khác thấy "Trang này không tìm thấy hoặc không hợp lệ".
- Mở link Live khi chưa có bản Live: "Ứng dụng đang trong giai đoạn phát triển, vui lòng thử lại sau!".

## 4. Deploy

### 4.1 CLI [ZALO] `devtools/cli/deploy`

```bash
zmp login     # QR-login bằng tài khoản Admin/Developer của Mini App
zmp deploy    # hỏi: Version status (mặc định Development) + Description
```

Cờ không tương tác: docs **không liệt kê**. Mã nguồn gói `zmp-cli@4.0.7` có các chuỗi tùy chọn `-p, --passive` (non-interactive), `-t, --testing`, `-m, --desc <message>`, `-e, --existing`, `-M, --mode <m>`, `-o, --outputDir <output>` [CHƯA XÁC MINH] — chạy `zmp deploy --help` trên máy bạn để xác nhận trước khi đưa vào CI.

CI/CD [ZALO] `frequently-solved-issues` (mục "Lỗi CI/CD"): dùng `npx zmp-developer-token login <ZALO_APP_ID> <ZALO_APP_SECRET> <ZALO_REFRESH_TOKEN>` và `NEW_ACCESS_TOKEN=<TOKEN> npx zmp-developer-token deploy <MINI_APP_ID>`. Lỗi `Permission denied. Please login again.` thường do: refresh token thuộc Zalo App khác; nhầm `MINI_APP_ID` với `ZALO_APP_ID`; biến môi trường `ZMP_TOKEN` của runner ghi đè `.env`.

### 4.2 VS Code Extension [ZALO] `devtools/ext/deploy`

Đăng nhập bằng QR (Admin/Developer) → hộp Deploy: chọn loại phiên bản, nhập mô tả (bắt buộc với Testing) → `Deploy` → nhận QR + deep link; xem lại ở "Lịch Sử Phiên Bản".

### 4.3 Open API (đối tác) [ZALO]

| API | Tham số chính | Trả về |
|---|---|---|
| `deployMiniApp` | `miniAppId`, `file` (zip build), `name?`, `description?` | `versionId`, `entrypoint` |
| `listVersions` | `miniAppId`, `offset`, `limit` | `versions[]` có `status`, `size`, `entrypoint` |
| `requestPublishMiniApp` (cập nhật 05/03/2026) | `miniAppId`, `versionId`, `description` (bắt buộc) | `error`, `message` |
| `publishMiniApp` | `miniAppId`, `versionId` | `error`, `message` |
| `appPermission` | lấy danh sách quyền + trạng thái `UNREGISTERED → WAITING_APPROVAL → APPROVED`; đăng ký quyền kèm `note`, `consentText` | `successPermissions` (có thể thành công một phần) |

### 4.4 Quota & giới hạn [ZALO] `frequently-solved-issues`

| Hạng mục | Giới hạn | Thông báo lỗi |
|---|---|---|
| Deploy Development | **300 lần / tháng / Mini App** | `You have reached your 30-day deployment limit. Please try again later.` |
| Deploy Testing | **60 lần / tháng / Mini App** | như trên |
| Dung lượng phiên bản | **10MB toàn app**, **3MB mỗi file** | `The file size is too large.` |

Khắc phục dung lượng: ảnh/video đưa lên server/CDN của bạn; script nặng → code splitting [ZALO]. Mã lỗi số kèm thông báo (old kit ghi `-2004`) **không có trong tài liệu** [CHƯA XÁC MINH].

[KHUYẾN NGHỊ] Lặp bằng Development; chỉ tạo Testing khi định gửi duyệt hoặc cần QA có đánh số. Đặt mô tả Testing phản ánh đúng thay đổi chính (docs khuyên để "dễ dàng quay trở lại phiên bản trước đó").

## 5. Khai báo quyền — làm TRƯỚC hoặc CÙNG lần gửi duyệt

[ZALO] `intro/request-permission`: quyền cần "Zalo" cho phép được **bộ phận kiểm duyệt xét khi xét duyệt phiên bản mới**. Các bước: Mini App Center → **Quyền Mini App** → chọn quyền → **mô tả lý do & hình ảnh** → (tùy chọn) nội dung mô tả hiển thị cho người dùng → Gửi xét duyệt → kết quả qua OA & Mini App Center.

[ZALO] `frequently-solved-issues`: xin quyền "ở **Bước 1 trong lúc gửi xét duyệt phiên bản**, hoặc mục Quản lý > Quản lý quyền". Không xin → lỗi chỉ xảy ra với người dùng ngoài tập Developer/Admin (Developer/Admin dùng được mọi API để tích hợp).

[ZALO] Điều khoản sử dụng 5.3.3.a: Zalo "chỉ cấp quyền cho Mini App **đã được phát hành hoặc đang trong quá trình thẩm định**"; quyền phải phù hợp loại hình dịch vụ đã khai báo; mô tả quyền phải nêu rõ **mục đích, hoàn cảnh, kịch bản** sử dụng.

⇒ Hệ quả thực tế:
- Thêm tính năng dùng quyền mới (vị trí, SĐT, camera…) ⇒ khai báo quyền **trong cùng lần gửi bản Testing chứa tính năng đó**; nếu không, bản Live sẽ lỗi với người dùng thường dù Admin test vẫn chạy.
- Luôn test lại bằng **tài khoản Zalo thường** trên bản Live sau publish [KHUYẾN NGHỊ — vì Admin/Developer bỏ qua kiểm tra quyền].
- Chuẩn bị gì khi khai báo: xem `review-checklist.md` §F.

## 6. Gửi duyệt [ZALO] `intro/public-mini-program`

1. `mini.zalo.me/developers` → **Quản lý phiên bản → Danh sách phiên bản**.
2. Chọn bản **Testing** → gửi yêu cầu xét duyệt, làm theo các bước (bao gồm bước khai báo quyền).
3. Trạng thái → **Chờ xét duyệt**. Thời gian: **3 ngày làm việc**, không tính T7, CN, lễ (Chính sách kiểm duyệt 9.1).

Nội dung mô tả khi gửi duyệt nên có [ZALO trừ khi ghi khác]:
- Mô tả trung thực tính năng thực tế (Điều khoản 5.2.a).
- **Tài khoản + mật khẩu test** nếu app có hệ thống tài khoản riêng, đã bật mọi tính năng (Điều khoản 5.2.a).
- Thời gian bắt đầu/kết thúc nếu là Mini App campaign/sự kiện có thời hạn (Chính sách 9.4).
- Yêu cầu mở lại tìm kiếm nếu app từng bị tắt tìm kiếm (`frequently-solved-issues`).
- [KHUYẾN NGHỊ] Đường đi tới từng màn hình dùng quyền, deep link test, ghi chú thay đổi so với bản trước.

**Mỗi bản cập nhật tính năng/giao diện đều phải thẩm định lại** (Điều khoản 5.2.b) [ZALO].

## 7. Publish, cập nhật, rollback

- Bản **Đã duyệt** → bấm **Publish** để phân phối (`intro/public-mini-program`) [ZALO]. Duyệt xong không tự publish.
- Cập nhật = deploy Testing mới → gửi duyệt → publish. Không có cơ chế "hotfix bỏ qua duyệt" trong tài liệu [ZALO: 5.2.b].
- **Rollback**: docs chỉ nói mô tả phiên bản giúp "dễ dàng quay trở lại phiên bản trước đó"; **không mô tả** thao tác rollback (publish lại bản cũ đã duyệt hay phải duyệt lại) [CHƯA XÁC MINH] — kiểm tra trong Danh sách phiên bản của console xem bản cũ có nút Publish không. [KHUYẾN NGHỊ] Tách cấu hình runtime/feature flag phía server để tắt tính năng lỗi không cần phiên bản mới — **nhưng** không được dùng cơ chế bật/tắt ẩn để thay đổi tính năng nhằm vượt kiểm duyệt (Điều khoản 7.3, gạch đầu dòng cuối) [ZALO].
- Gỡ lỗi bản Live: thêm `zDebug=true` vào deep link, ví dụ `https://zalo.me/s/<MINI_APP_ID>/?zDebug=true`; hoặc Chrome remote debugging qua USB (Android) [ZALO] `frequently-solved-issues`.

## 8. Sau khi Live — duy trì [ZALO] Chính sách kiểm duyệt 9.2, Điều khoản 11

- Phải duy trì: xác thực OA/tài liệu hợp lệ; tính năng chính chạy ổn định; **≥ 10 lượt truy cập/tháng**. Không đạt trong 3 tháng → có thể bị **hạn chế hiển thị hoặc vô hiệu hóa**.
- Bị tắt tìm kiếm nếu có form đăng nhập username/password bắt buộc (trừ app nội bộ truy cập qua deep link/QR/shortcut) [ZALO] `frequently-solved-issues`.
- Biện pháp xử lý vi phạm: ẩn/gỡ nội dung hoặc Mini App, thu hồi phê duyệt, chặn gửi thông báo, tắt giao dịch, đình chỉ tài khoản…; thông báo trước **≥ 05 ngày** cho Nhà phát triển trước khi tạm ngừng/chấm dứt/hạn chế tài khoản, trừ trường hợp khẩn cấp (Điều khoản 11.2–11.3).
- Ngừng vận hành Mini App ⇒ **xoá hoàn toàn dữ liệu người dùng trong 24 giờ** (trừ khi có đồng ý bằng văn bản để giữ) và lưu bằng chứng việc xoá (Điều khoản 5.3.3.d) [ZALO].
- Lưu dữ liệu hoạt động **≥ 12 tháng**; dữ liệu hợp đồng giao kết với người dùng **≥ 03 năm** (Điều khoản 8.2.l) [ZALO].

## 9. Kênh hỗ trợ [ZALO] Chính sách kiểm duyệt 9.5

| Loại Mini App | Liên hệ |
|---|---|
| Cơ quan nhà nước / đơn vị sự nghiệp | OA "Zalo chuyển đổi số" hoặc `minicqnn@zalo.me` |
| Tài chính, tín dụng, ngân hàng, bảo hiểm | `support@fiza.ai` |
| Còn lại (kể cả cần duyệt đặc biệt) | `hotrodoitac@zaloplatforms.com` |
