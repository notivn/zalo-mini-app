---
name: zmp-release
description: Phát hành và kiểm duyệt Zalo Mini App — deploy Development/Testing, khai báo quyền, gửi duyệt, publish, quota deploy và giới hạn dung lượng, checklist PASS/FAIL theo Chính sách kiểm duyệt và Điều khoản Zalo Mini App, lý do bị từ chối, cùng tuân thủ dữ liệu cá nhân Việt Nam (Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP, Nghị định 330/2026/NĐ-CP xử phạt) và dàn ý chính sách quyền riêng tư. Dùng trước khi gửi duyệt hoặc publish, khi app bị từ chối, khi thêm tính năng thu thập dữ liệu cá nhân (tên, ảnh đại diện, số điện thoại, vị trí, CCCD), khi thiết kế màn hình xin quyền/đồng ý, khi viết privacy policy. Từ khoá - deploy, zmp deploy, phát hành, xuất bản, gửi duyệt, xét duyệt, kiểm duyệt, bị từ chối, publish, release, review, rejected, censorship, quota, quyền Mini App, permission, consent, đồng ý, dữ liệu cá nhân, privacy policy, chính sách quyền riêng tư, PDPD, DPIA, Luật 91/2025, Nghị định 356/2025, Nghị định 330/2026.
---

# zmp-release — Kiểm duyệt, phát hành & tuân thủ dữ liệu cá nhân

Kiểm chứng: 2026-11-27. Viết tắt: **CS** = Chính sách kiểm duyệt, **ĐK** = Điều khoản sử dụng Zalo Mini App, **L91/NĐ356** = Luật 91/2025/QH15 / Nghị định 356/2025/NĐ-CP. Nguồn chính: `/docs/MA/intro/{overview,getting-started,public-mini-program,censorship-overview,request-permission}`, `/docs/MA/devtools/{cli,ext}/deploy`, `/docs/MA/intro/getting-started/frequently-solved-issues`, Chính sách kiểm duyệt (`miniapp.zaloplatforms.com/documents/zalo-mini-app-censorship-policy/`), Điều khoản sử dụng (`.../zalo-mini-app-developer-program-agreement/`, 25/09/2026), văn bản pháp luật trong `references/pdpd-compliance.md`.

## Khi nào dùng

| Tình huống | Làm gì |
|---|---|
| Sắp gửi duyệt / publish | Chạy toàn bộ `references/review-checklist.md`, rồi theo `references/publish-flow.md` |
| Bị từ chối | `review-checklist.md` §H–I, đối chiếu lý do với mục tương ứng |
| Thêm tính năng dùng SĐT, vị trí, camera, ảnh, thông báo, follow OA | Khai báo quyền **cùng lần gửi bản Testing đó** (`publish-flow.md` §5) + màn hình giải thích/đồng ý (`pdpd-compliance.md` §3, §12) |
| Thu thập dữ liệu cá nhân mới (tên/ảnh, SĐT, địa chỉ, vị trí, ảnh CCCD, analytics) | `pdpd-compliance.md` §2 (phân loại), §8 (DPIA/miễn trừ), §11 (checklist) |
| Viết Chính sách quyền riêng tư / Điều khoản | `pdpd-compliance.md` §13 (dàn ý MẪU) + `review-checklist.md` C10–C11 |
| Chọn hạ tầng/vendor (cloud, analytics, CRM ở nước ngoài) | `pdpd-compliance.md` §5, §7 |

## Luồng phát hành (tóm tắt)

1. **Xác thực KYB** (OA đã xác thực hoặc bộ tài liệu; ngành có điều kiện + giấy phép con) — bắt buộc trước khi gửi duyệt. [ZALO] `intro/public-mini-program`
2. `zmp deploy` → **Development** để lặp (ghi đè, 300 lần/tháng) → **Testing** khi sẵn sàng (đánh số, 60 lần/tháng). [ZALO] `devtools/cli/deploy`, `frequently-solved-issues`
3. Khai báo **Quyền Mini App** (lý do + ảnh chụp màn hình) — Zalo xét cùng vòng duyệt phiên bản. [ZALO] `intro/request-permission`
4. Console `mini.zalo.me/developers` → Quản lý phiên bản → Danh sách phiên bản → bản Testing → **gửi xét duyệt** (ghi mô tả trung thực, tài khoản test nếu có). [ZALO]
5. Chờ **3 ngày làm việc**; kết quả qua OA + Mini App Center (đối tác: webhook `versions.review.done`). [ZALO] CS 9.1
6. **Đã duyệt → bấm Publish** (không tự publish). Kiểm tra lại bằng tài khoản Zalo **thường**. [ZALO] + [KHUYẾN NGHỊ]

## Bẫy quan trọng nhất

- **Admin/Developer dùng được mọi API kể cả chưa xin quyền** → test bằng tài khoản đó không chứng minh gì; người dùng thường sẽ lỗi nếu quên khai báo quyền. [ZALO] `frequently-solved-issues`
- **Giới hạn gói: 10MB toàn app, 3MB mỗi file.** [ZALO] `frequently-solved-issues`
- **Không xin quyền ngay khi mở app**; phải giải thích mục đích trước popup, có nút từ chối, từ chối vẫn dùng được phần không liên quan; không tự đóng app khi bị từ chối. [ZALO] CS 6.1–6.3, ĐK 5.3.3.b
- **Không bắt đăng nhập/đăng ký** để dùng app (trừ app nội bộ) — app có form username/password bắt buộc có thể bị **tắt tìm kiếm**. [ZALO] CS 6.4, `frequently-solved-issues`
- **Không link ra ngoài** (chỉ ngoại lệ tài liệu chính sách/điều khoản, và phải nhúng/popup hoặc vô hiệu hoá nút ra ngoài); **không đăng nhập Google/Facebook**. [ZALO] CS 4.1, ĐK 5.4.a
- **Có giá + mua hàng ⇒ bắt buộc Checkout SDK**; chưa có thì ẩn giá, đổi thành "Liên hệ/Tư vấn". [ZALO] CS 8
- Cấm: tự treo quảng cáo, vật phẩm ảo/nội dung số (khoá học online, gói nhạc/phim), rút tiền/trả thưởng, tính năng mạng xã hội, game. [ZALO] CS 4.3–4.6, Danh mục hàng hoá/dịch vụ cấm
- Tên: không viết hoa toàn bộ, không danh từ chung, không chứa "App"/"Mini App"/"Zalo", không ký tự `# $ @ !`/emoji; logo chính chủ, không SĐT/QR, không nền trong suốt. [ZALO] CS 1–2
- Bắt buộc hiển thị trong app: tên/mã số doanh nghiệp, địa chỉ, SĐT, **số phiên bản Mini App**, kênh hỗ trợ & khiếu nại. [ZALO] ĐK 5.5
- **Dữ liệu nhận từ Zalo phải được xử lý, lưu trữ trong lãnh thổ Việt Nam** (hệ thống nhận dữ liệu không được có IP ngoài VN). [ZALO] ĐK 5.3.3.b, 7.5
- **NĐ 13/2023 đã hết hiệu lực từ 01/01/2026** — dù trang `censorship-overview` và DPA của Zalo vẫn trích nó. Căn cứ hiện hành: **Luật 91/2025/QH15 + NĐ 356/2025/NĐ-CP**; xử phạt theo **NĐ 330/2026/NĐ-CP** (hiệu lực 19/08/2026). [LUẬT]
- **Vị trí, ảnh CCCD, sinh trắc, dữ liệu theo dõi hành vi là dữ liệu NHẠY CẢM** (Đ.4 k.1 NĐ356): phải báo người dùng là nhạy cảm, phân quyền truy cập, và doanh nghiệp nhỏ **mất miễn trừ DPIA**. [LUẬT]
- Thời hạn xử lý yêu cầu của người dùng: phản hồi 2 ngày làm việc; xoá 20 ngày; rút đồng ý 15 ngày; xem/sửa 10 ngày (Đ.5 NĐ356). Theo luật, "72 giờ" chỉ dành cho **thông báo sự cố** (Đ.23 L91, Đ.29 NĐ356) [LUẬT]; riêng DPA của Zalo còn yêu cầu thông báo, phối hợp với Zalo **≤ 72 giờ** khi nhận yêu cầu hợp lệ của chủ thể (`pdpd-compliance.md` §4) [ZALO].
- Xử lý webhook `user.revoke.consent` (người dùng rút đồng ý & xoá dữ liệu). [ZALO] `openApis/open/webhook/eventRevokeAndRemoveUserData`

## Routing

| File | Nội dung |
|---|---|
| [references/publish-flow.md](references/publish-flow.md) | 8 bước, KYB, vòng đời phiên bản & `VersionStatus`, CLI/Extension/Open API deploy, CI (`zmp-developer-token`), quota, thời điểm khai báo quyền, gửi duyệt, publish, rollback, duy trì sau Live, kênh hỗ trợ |
| [references/review-checklist.md](references/review-checklist.md) | Checklist PASS/FAIL: tiền điều kiện, metadata, nội dung/chính sách, kỹ thuật/hiệu năng, UX, quyền (bảng quyền cần Zalo duyệt + hồ sơ khai báo), quyền riêng tư; lý do bị từ chối; xử lý khi bị từ chối |
| [references/pdpd-compliance.md](references/pdpd-compliance.md) | Khung pháp lý đã kiểm chứng (L91, NĐ356, NĐ330, NĐ392), phân loại dữ liệu, đồng ý, quyền & thời hạn, bảo mật/vị trí dữ liệu, sự cố, xuyên biên giới, DPIA/DPO/miễn trừ, bảng mức phạt, checklist thực hành, mẫu `ConsentRecord` + UI đồng ý, dàn ý chính sách quyền riêng tư (MẪU) |

Liên quan (skill khác trong kit): `zalo-mini-app` (API SDK, xin quyền, mã lỗi), `zmp-backend-security` (xác minh chữ ký webhook, token, xử lý dữ liệu phía server).
