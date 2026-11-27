# Tuân thủ bảo vệ dữ liệu cá nhân (Việt Nam) cho Zalo Mini App

Mục đích: khung pháp lý hiện hành (đến 27/11/2026) + nghĩa vụ hợp đồng với Zalo, chuyển thành checklist kỹ thuật/UX và dàn ý chính sách quyền riêng tư.

> **Không phải tư vấn pháp lý.** Tài liệu diễn giải văn bản thành yêu cầu sản phẩm. App xử lý dữ liệu nhạy cảm (vị trí, sinh trắc, ảnh CCCD, sức khỏe, tài chính, theo dõi hành vi), dữ liệu trẻ em, hoặc chuyển dữ liệu ra nước ngoài ⇒ **phải có ý kiến pháp chế**.

Nguồn:
- Luật Bảo vệ dữ liệu cá nhân số **91/2025/QH15** — metadata: Cổng TTĐT Chính phủ `https://chinhphu.vn/?pageid=27160&docid=214590&classid=1&typegroupid=3` (bản ký số `datafiles.chinhphu.vn/cpp/files/vbpq/2025/7/91qh.signed.pdf` là ảnh quét, không trích được chữ); toàn văn đối chiếu: `luatvietnam.vn/dan-su/luat-bao-ve-du-lieu-ca-nhan-2025-so-91-2025-qh15-405135-d1.html` (thứ cấp)
- Nghị định **356/2025/NĐ-CP** — toàn văn hợp nhất: `luatvietnam.vn/dan-su/nghi-dinh-356-2025-nd-cp-quy-dinh-chi-tiet-luat-bao-ve-du-lieu-ca-nhan-422896-d1.html` (thứ cấp)
- Nghị định **330/2026/NĐ-CP** (xử phạt) — Báo Điện tử Chính phủ `baochinhphu.vn/muc-xu-phat-vi-pham-hanh-chinh-doi-voi-hanh-vi-vi-pham-ve-bao-ve-du-lieu-ca-nhan-102260822154959691.htm` (22/08/2026); toàn văn: `luatvietnam.vn/vi-pham-hanh-chinh/nghi-dinh-330-2026-nd-cp-xu-phat-vi-pham-hanh-chinh-trong-an-ninh-mang-va-bao-ve-du-lieu-445214-d1.html` (thứ cấp)
- Nghị định **392/2026/NĐ-CP** (sửa NĐ 356) — `luatvietnam.vn/dau-tu/nghi-dinh-392-2026-nd-cp-sua-doi-thu-tuc-hanh-chinh-dieu-kien-dau-tu-kinh-doanh-an-ninh-trat-tu-451905-d1.html` (thứ cấp; **chưa tìm thấy trên nguồn chính phủ**)
- Zalo: Điều khoản sử dụng (**ĐK**, 25/09/2026) `https://miniapp.zaloplatforms.com/documents/zalo-mini-app-developer-program-agreement/`; Thoả thuận xử lý dữ liệu công khai (**DPA**, 4/12/2025) `.../public-dpa/`; Chính sách kiểm duyệt (**CS**) `https://miniapp.zaloplatforms.com/documents/zalo-mini-app-censorship-policy/`; `/docs/MA/intro/censorship-overview`; `/docs/MA/openApis/open/webhook/eventRevokeAndRemoveUserData`

Kiểm chứng: 2026-11-27. Viết tắt: **L91** = Luật 91/2025/QH15; **NĐ356**, **NĐ330**, **NĐ392**; Đ. = Điều, k. = khoản, đ. = điểm.

---

## 1. Khung pháp lý hiện hành [LUẬT]

| Văn bản | Ban hành | Hiệu lực | Ghi chú |
|---|---|---|---|
| **L91** — Luật Bảo vệ dữ liệu cá nhân | Quốc hội thông qua 26/06/2025 | **01/01/2026** (Đ.38 k.1) | 5 chương, 39 điều |
| **NĐ356** — quy định chi tiết L91 | 31/12/2025 | **01/01/2026** (Đ.42 k.1) | 5 chương, 42 điều + Phụ lục biểu mẫu |
| **NĐ 13/2023/NĐ-CP** | 17/04/2023 | **Hết hiệu lực 01/01/2026** (Đ.42 k.2 NĐ356) | Đồng ý thu theo NĐ13 trước 01/01/2026 vẫn dùng tiếp, không phải xin lại; hồ sơ DPIA/chuyển ra nước ngoài đã được tiếp nhận theo NĐ13 vẫn dùng (Đ.39 L91) |
| **NĐ330** — xử phạt VPHC an ninh mạng & BVDLCN | 19/08/2026 | **19/08/2026** (Đ.80) | 4 chương, 82 điều; **Mục 6 Chương II (Đ.39–71)** về dữ liệu cá nhân |
| **NĐ392** — sửa đổi các NĐ về thủ tục hành chính lĩnh vực an ninh trật tự | 20/10/2026 | **15/11/2026** (Đ.48) | Chương VII (Đ.42–47) sửa Đ.17, 18, 19, 20, 25, 26 NĐ356 (thủ tục nộp hồ sơ DPIA/chuyển xuyên biên giới) — [LUẬT] theo nguồn thứ cấp, đối chiếu Công báo trước khi trích |

⚠️ Tài liệu của Zalo (`censorship-overview` cập nhật 9/11/2026; DPA 4/12/2025) **vẫn viện dẫn NĐ 13/2023**. Đó là văn bản đã hết hiệu lực; yêu cầu thực chất của Zalo vẫn áp dụng, nhưng căn cứ pháp lý phải trích L91/NĐ356.

Bảng ánh xạ từ NĐ13 cũ:

| Nội dung | Căn cứ cũ (đã hết hiệu lực) | Căn cứ hiện hành |
|---|---|---|
| Đồng ý | Đ.11 NĐ13 | Đ.9 L91 + Đ.6 NĐ356 |
| Quyền chủ thể | Đ.9 NĐ13 | Đ.4 L91 + Đ.5 NĐ356 (thời hạn) |
| Thông báo xử lý | Đ.13 NĐ13 | Không còn điều riêng: Đ.9 k.2 L91 (thông tin trước khi đồng ý), Đ.6 k.4 NĐ356 (nhạy cảm), Đ.29 k.1, k.6 L91 (MXH/truyền thông trực tuyến), Đ.31 k.3.b L91 (vị trí) |
| Xoá | — | Đ.14 L91 + Đ.5 k.4 NĐ356 |
| "72 giờ" | thời hạn xử lý yêu cầu | Nay **chỉ** dùng cho thông báo vi phạm (Đ.23 k.1 L91; Đ.29 NĐ356) |

## 2. Phân loại dữ liệu Mini App hay gặp [LUẬT]

| Dữ liệu | Loại | Căn cứ |
|---|---|---|
| Tên hiển thị / họ tên | Cơ bản | Đ.3 k.1 NĐ356 |
| Ảnh đại diện / hình ảnh cá nhân | Cơ bản | Đ.3 k.6 NĐ356 |
| Số điện thoại; **số** CCCD/định danh, hộ chiếu, GPLX, biển số | Cơ bản | Đ.3 k.7 NĐ356 |
| Địa chỉ liên hệ, nơi ở | Cơ bản | Đ.3 k.4 NĐ356 |
| Ngày sinh, giới tính, quốc tịch | Cơ bản | Đ.3 k.2, 3, 5 NĐ356 |
| Thông tin tài khoản số của cá nhân | Cơ bản | Đ.3 k.10 NĐ356 — Zalo user ID có thuộc nhóm này không: [CHƯA XÁC MINH], coi là dữ liệu cá nhân |
| **Vị trí xác định qua dịch vụ định vị** (`getLocation`) | **Nhạy cảm** | Đ.4 k.1.h NĐ356 |
| **Ảnh thẻ căn cước/CCCD/CMND**; tên đăng nhập + mật khẩu tài khoản định danh điện tử | **Nhạy cảm** | Đ.4 k.1.i NĐ356 |
| Sinh trắc học (khuôn mặt eKYC, vân tay), đặc điểm di truyền | **Nhạy cảm** | Đ.4 k.1.đ NĐ356 |
| Tình trạng sức khỏe | **Nhạy cảm** | Đ.4 k.1.d NĐ356 |
| Thẻ/tài khoản ngân hàng, lịch sử giao dịch, thông tin tín dụng | **Nhạy cảm** | Đ.4 k.1.k NĐ356 |
| **Dữ liệu theo dõi hành vi, hoạt động sử dụng** dịch vụ trên không gian mạng (event log, analytics gắn với người dùng) | **Nhạy cảm** | Đ.4 k.1.l NĐ356 — phạm vi thực tế cần pháp chế xác nhận |

Hệ quả khi xử lý dữ liệu nhạy cảm: phải **thông báo đây là dữ liệu nhạy cảm** khi xin đồng ý (Đ.6 k.4 NĐ356); phải có **phân quyền giới hạn truy cập, quy trình, biện pháp bảo mật** (Đ.4 k.2 NĐ356); **mất miễn trừ DPIA/DPO** của doanh nghiệp nhỏ (Đ.41 NĐ356, §8). "Dữ liệu cá nhân sau khi khử nhận dạng không còn là dữ liệu cá nhân" (Đ.2 k.1 L91).

## 3. Sự đồng ý [LUẬT]

- Hợp lệ khi **tự nguyện** và người dùng **biết rõ**: (a) loại dữ liệu + mục đích; (b) bên kiểm soát (hoặc kiểm soát và xử lý); (c) quyền, nghĩa vụ của chủ thể — Đ.9 k.2 L91.
- Thể hiện **rõ ràng, cụ thể, in/sao chép được**, kể cả dạng điện tử kiểm chứng được — Đ.9 k.3 L91; phương thức gồm "nền tảng, ứng dụng có thiết lập kỹ thuật xin sự đồng ý", phải **kiểm chứng được ai đồng ý, lúc nào, nội dung gì** — Đ.6 k.1 NĐ356.
- **Từng mục đích**; không kèm điều kiện phải đồng ý mục đích khác; hiệu lực tới khi chủ thể thay đổi; **im lặng/không phản hồi ≠ đồng ý** — Đ.9 k.4 L91.
- Bên kiểm soát **phải lưu trữ** sự đồng ý; tranh chấp thì **bên kiểm soát chứng minh** — Đ.6 k.2 NĐ356.
- **Cấm mặc định đồng ý** và chỉ dẫn mập mờ giữa đồng ý/không đồng ý; thiết lập mặc định phải bảo vệ dữ liệu — Đ.6 k.3 NĐ356.
- Dữ liệu nhạy cảm: **phải thông báo là dữ liệu cá nhân nhạy cảm** — Đ.6 k.4 NĐ356.
- Thu thập phải có đồng ý **trước khi thu thập**, trừ luật quy định khác — Đ.11 k.1 L91.
- Rút đồng ý **không hồi tố** với xử lý trước thời điểm rút — Đ.10 k.4 L91; yêu cầu rút/hạn chế phải bằng văn bản, kể cả dạng điện tử kiểm chứng được — Đ.10 k.2 L91.
- Trường hợp **không cần đồng ý** (Đ.19 k.1 L91): (a) bảo vệ tính mạng, sức khỏe… trường hợp cấp bách; (b) khẩn cấp, an ninh quốc gia, phòng chống tội phạm; (c) hoạt động cơ quan nhà nước; (d) **thực hiện thỏa thuận của chủ thể** với tổ chức; (đ) trường hợp khác theo luật. Khi dựa vào Đ.19 phải có cơ chế giám sát (Đ.19 k.2).
- Trẻ em: người đại diện theo pháp luật thực hiện quyền; công bố/tiết lộ đời tư của trẻ **từ đủ 07 tuổi** cần đồng ý của **cả trẻ và người đại diện** — Đ.24 k.2 L91.

Yêu cầu tương ứng của Zalo [ZALO]: API nhạy cảm (SĐT, Follow OA, Request Notification…) chỉ gọi **sau khi người dùng đồng ý**; thông báo rõ mục đích, phạm vi trước khi thu thập; không bắt nhập SĐT/dữ liệu cá nhân khi người dùng chưa kích hoạt tính năng liên quan; từ chối quyền ⇒ không tự đóng app và **ngừng xử lý** — ĐK 5.3.3.a–b; CS 6, 7.

## 4. Quyền của chủ thể và thời hạn xử lý [LUẬT]

Quyền (Đ.4 k.1 L91): được biết · đồng ý/không đồng ý/rút đồng ý · xem, chỉnh sửa · yêu cầu cung cấp, xoá, hạn chế xử lý, phản đối · khiếu nại, tố cáo, khởi kiện, bồi thường · yêu cầu áp dụng biện pháp bảo vệ.

Bên kiểm soát phải có **quy trình, thủ tục, biểu mẫu rõ ràng** và cho chủ thể biết cách thực hiện quyền (Đ.5 k.1 NĐ356).

| Yêu cầu | Phản hồi | Thực hiện | Cần bên xử lý/bên thứ ba | Gia hạn (1 lần) | Căn cứ |
|---|---|---|---|---|---|
| Rút đồng ý / hạn chế / phản đối | 02 ngày làm việc | 15 ngày | 20 ngày | ≤ 15 ngày | Đ.5 k.2 NĐ356 |
| Xem / chỉnh sửa / cung cấp | 02 ngày làm việc | 10 ngày | 15 ngày | ≤ 10 ngày | Đ.5 k.3 NĐ356 |
| **Xoá** | 02 ngày làm việc | **20 ngày** | 30 ngày | ≤ 20 ngày | Đ.5 k.4 NĐ356 |
| Áp dụng biện pháp bảo vệ | 02 ngày làm việc | 15 ngày | — | ≤ 15 ngày | Đ.5 k.5 NĐ356 |

- Gia hạn: phải báo lý do và **chứng minh gia hạn là cần thiết** (Đ.5 NĐ356). "Ngày" ở các mốc 10/15/20/30 không ghi rõ ngày làm việc hay ngày lịch → [KHUYẾN NGHỊ] thiết kế theo **ngày lịch** (chặt hơn).
- **Không xoá** khi thuộc Đ.19 L91 hoặc việc xoá vi phạm Đ.4 k.3 L91 (Đ.14 k.2); không xoá được vì lý do chính đáng ⇒ **phải thông báo** cho chủ thể (Đ.14 k.5). Xoá bằng biện pháp an toàn, chống khôi phục trái phép (Đ.14 k.3–4).
- Lưu dữ liệu chỉ trong thời gian phù hợp mục đích (Đ.3 k.3 L91).

Nghĩa vụ hợp đồng với Zalo [ZALO]:
- Cung cấp cơ chế để người dùng **tự xoá** dữ liệu đã chia sẻ cho Mini App; khi người dùng rút đồng ý & xoá dữ liệu cho toàn bộ tài khoản Zalo ⇒ xoá toàn bộ dữ liệu liên quan (ĐK 5.3.3.d). Zalo gửi webhook `user.revoke.consent` (`appId`, `userId`, `timestamp`, header `X-ZEvent-Signature`) — `openApis/open/webhook/eventRevokeAndRemoveUserData`.
- Nhận yêu cầu hợp lệ của chủ thể ⇒ tự thực hiện và **thông báo, phối hợp với Zalo không trễ hơn 72 giờ** (DPA 2.1, 4.4).
- Có cơ chế để người dùng truy cập dữ liệu của mình (ĐK 5.4.b).

## 5. Bảo mật, lưu trữ, vị trí dữ liệu

- Dữ liệu nhạy cảm: phân quyền, quy trình, biện pháp bảo mật (Đ.4 k.2 NĐ356) [LUẬT]; sinh trắc: bảo mật vật lý thiết bị lưu trữ/truyền tải, hạn chế truy cập, hệ thống theo dõi xâm phạm (Đ.31 k.4.a L91) [LUẬT].
- Điện toán đám mây: hợp đồng với nhà cung cấp phải nêu tuân thủ pháp luật VN về BVDLCN, luồng dữ liệu, vai trò, biện pháp bảo mật, thời hạn xử lý/xoá; dữ liệu cá nhân trên cloud **mã hoá khi lưu và khi truyền**, phân quyền nghiêm ngặt (Đ.12 k.2, k.4 NĐ356) [LUẬT].
- **Xử lý, lưu trữ trong lãnh thổ Việt Nam**; hệ thống nhận dữ liệu từ Platform **không được nằm ngoài/có IP ngoài Việt Nam** (ĐK 5.3.3.b, 7.5; DPA 2.2) [ZALO]. ⇒ Backend/DB/log chứa dữ liệu từ Zalo phải đặt tại VN.
- Không chia sẻ cho bên thứ ba khi chưa được người dùng cho phép (ĐK 5.3.3.d); chỉ định bên thứ ba xử lý dữ liệu nhận từ Platform phải **báo Zalo ngay** và được Zalo đồng ý (DPA 2.2) [ZALO]. Chuyển giao cho bên xử lý/bên thứ ba cần **thoả thuận** nêu mục đích, loại dữ liệu, thời hạn, cơ sở pháp lý, trách nhiệm (Đ.7 k.1 NĐ356) [LUẬT].
- Ghi và lưu **nhật ký hệ thống** quá trình xử lý dữ liệu cá nhân, cung cấp cho Zalo khi được yêu cầu (DPA 2.1) [ZALO].
- Lưu dữ liệu hoạt động ≥ 12 tháng; dữ liệu hợp đồng với người dùng ≥ 03 năm (ĐK 8.2.l) [ZALO] — ghi vào chính sách lưu trữ như "nghĩa vụ hợp đồng/pháp luật", không coi là đồng ý.
- Ngừng vận hành Mini App ⇒ xoá hoàn toàn dữ liệu người dùng **trong 24 giờ** và giữ bằng chứng (ĐK 5.3.3.d) [ZALO].

## 6. Thông báo vi phạm (sự cố dữ liệu)

| Việc | Hạn | Căn cứ |
|---|---|---|
| Báo **cơ quan chuyên trách BVDLCN (Bộ Công an)** khi vi phạm có thể gây tổn hại quốc phòng, an ninh, trật tự hoặc xâm phạm tính mạng, sức khỏe, danh dự, tài sản của chủ thể | **≤ 72 giờ** từ khi phát hiện | Đ.23 k.1 L91 [LUẬT] |
| Bên xử lý phát hiện vi phạm → báo bên kiểm soát | "kịp thời" | Đ.23 k.1 L91 [LUẬT] |
| Lập **biên bản** xác nhận vi phạm | — | Đ.23 k.2 L91 [LUẬT] |
| Nội dung thông báo: tính chất (thời gian, địa điểm, hành vi, tổ chức/cá nhân, loại & số lượng dữ liệu), liên lạc bộ phận BVDLCN, hậu quả, biện pháp khắc phục; gửi theo **Mẫu số 08** hoặc qua Cổng thông tin quốc gia về BVDLCN | — | Đ.28 NĐ356 [LUẬT] |
| Sự cố **dữ liệu vị trí hoặc sinh trắc**: báo **chủ thể bị ảnh hưởng ≤ 72 giờ** (nội dung tối thiểu ở Đ.29 k.2), báo cơ quan theo Đ.28, **lưu hồ sơ ≥ 5 năm** từ khi khắc phục xong; không kịp báo từng người ⇒ thông báo công khai trên web/app chính thức | ≤ 72 giờ | Đ.29 NĐ356 [LUẬT] |
| Báo **Zalo** khi bạn ở vai trò bên xử lý | **≤ 24 giờ** từ khi xảy ra | DPA 4.8 [ZALO] |
| Báo cơ quan chuyên trách (vai trò bên kiểm soát) và phối hợp Zalo | ≤ 72 giờ | DPA 3.5 [ZALO] |

Cơ quan chuyên trách là đơn vị thuộc Bộ Công an (Đ.39 k.1 NĐ356); NĐ330 Đ.55 k.1.b gọi đích danh **Cục An ninh mạng và phòng, chống tội phạm sử dụng công nghệ cao (Bộ Công an)**. URL Cổng thông tin quốc gia về BVDLCN: [CHƯA XÁC MINH] — tra trên trang Bộ Công an trước khi ghi vào quy trình.

## 7. Chuyển dữ liệu xuyên biên giới [LUẬT]

- Gồm: chuyển dữ liệu đang lưu tại VN ra hệ thống lưu trữ ở nước ngoài; chuyển cho tổ chức/cá nhân ở nước ngoài; **dùng nền tảng ở nước ngoài để xử lý dữ liệu thu tại VN** (Đ.20 k.1 L91; Đ.17 k.1 NĐ356 nêu rõ cả cloud của nhà cung cấp ở nước ngoài). ⇒ Dùng SaaS analytics/CRM/email/AI đặt ngoài VN thường rơi vào đây [KHUYẾN NGHỊ: rà từng SDK/vendor].
- Phải lập **hồ sơ đánh giá tác động chuyển dữ liệu xuyên biên giới** (báo cáo theo **Mẫu số 09**) và nộp trong **60 ngày** từ ngày đầu chuyển (Đ.20 k.2 L91; Đ.18 NĐ356); thực hiện 1 lần, cập nhật theo Đ.22 L91.
- Từ 15/11/2026 (NĐ392 Đ.43): nộp kèm **Mẫu số 01a/01b** về cơ quan chuyên trách thuộc Bộ Công an; Bộ Công an phân loại, chuyển Công an cấp tỉnh xử lý; trả kết quả "đạt / đạt cần bổ sung / không đạt" trong **11 ngày làm việc**; hoàn thiện hồ sơ trong 30 ngày.
- Miễn hồ sơ: cơ quan nhà nước; tổ chức lưu dữ liệu **người lao động của mình** trên cloud; chủ thể tự chuyển; các trường hợp ở Đ.17 k.3 NĐ356 (báo chí; đã công khai theo luật; khẩn cấp; quản lý nhân sự xuyên biên giới; ký kết/thực hiện thủ tục vận chuyển, hậu cần, chuyển tiền, thanh toán, khách sạn, thị thực, học bổng) (Đ.20 k.6 L91).
- **Mâu thuẫn với hợp đồng Zalo**: luật cho phép chuyển ra nước ngoài nếu làm đủ thủ tục, nhưng ĐK 5.3.3.b/7.5 của Zalo yêu cầu xử lý, lưu trữ trong lãnh thổ VN và hệ thống nhận dữ liệu từ Platform phải ở VN; DPA 2.2 cho phép chuyển ra nước ngoài nếu làm đủ thủ tục pháp luật. Ta theo **mức chặt hơn (ĐK)**: hệ thống nhận dữ liệu từ Zalo đặt tại VN; mọi chuyển tiếp ra nước ngoài phải có hồ sơ + đồng ý + pháp chế duyệt.

## 8. Đánh giá tác động (DPIA), nhân sự BVDLCN, miễn trừ [LUẬT]

- **DPIA**: bên kiểm soát lập, lưu hồ sơ và gửi 01 bản chính trong **60 ngày** từ ngày đầu xử lý (Đ.21 k.1 L91); làm 1 lần, cập nhật **định kỳ 06 tháng khi có thay đổi**, cập nhật ngay (10 ngày) khi tổ chức lại/giải thể, đổi nhà cung cấp dịch vụ BVDLCN, đổi ngành nghề liên quan (Đ.22 L91; Đ.20 NĐ356). Báo cáo theo **Mẫu số 10**, kèm hợp đồng xử lý dữ liệu và chính sách/quy trình nội bộ (Đ.19 k.2–3 NĐ356). Từ 15/11/2026: nộp qua **Cổng dịch vụ công quốc gia**/trực tiếp/bưu chính kèm **Mẫu 02a/02b**; cập nhật theo **Mẫu 03a/03b**; trả kết quả trong 11 ngày làm việc (NĐ392 Đ.44–45).
- **Nhân sự/bộ phận BVDLCN (DPO)**: phải chỉ định hoặc thuê dịch vụ (Đ.33 k.2 L91); DPO cần trình độ **cao đẳng trở lên**, **≥ 02 năm** kinh nghiệm liên quan (pháp chế, CNTT, an ninh mạng, quản trị rủi ro…), đã được đào tạo BVDLCN; chỉ định bằng văn bản (Đ.13 NĐ356).
- **Miễn trừ** Đ.21, Đ.22, Đ.33 k.2 L91 (Đ.38 k.2–3 L91; Đ.41 NĐ356):

| Đối tượng | Quyền | Mất quyền khi |
|---|---|---|
| Doanh nghiệp nhỏ, khởi nghiệp | **Được chọn** không làm trong **05 năm** từ 01/01/2026 | Kinh doanh dịch vụ xử lý DLCN, **trực tiếp xử lý dữ liệu nhạy cảm**, hoặc từ khi đạt **≥ 100.000 chủ thể** (tích lũy) |
| Hộ kinh doanh, doanh nghiệp siêu nhỏ | **Không phải** làm | như trên |

⚠️ Mini App có `getLocation`, eKYC/ảnh CCCD, hoặc analytics theo dõi hành vi người dùng (Đ.4 k.1.l NĐ356) **nhiều khả năng mất miễn trừ** dù là startup [KHUYẾN NGHỊ: hỏi pháp chế].

Miễn trừ này **không** miễn các nghĩa vụ đồng ý, quyền chủ thể, thông báo vi phạm.

## 9. Điều 29 & 31 L91 — áp dụng cho Mini App?

- **Đ.31 k.3.b** (vị trí): "tổ chức, cá nhân **cung cấp nền tảng ứng dụng di động**" phải thông báo việc dùng dữ liệu vị trí, ngăn bên không liên quan thu thập, **cung cấp tùy chọn theo dõi vị trí**. Phạt 50–70 triệu (NĐ330 Đ.70 k.1.a–b). Mini App có phải "nền tảng ứng dụng di động" không: [CHƯA XÁC MINH] ⇒ [KHUYẾN NGHỊ] vẫn làm: thông báo + bật/tắt định vị trong app.
- **Đ.29** (mạng xã hội, dịch vụ truyền thông trực tuyến): thông báo dữ liệu thu khi cài/dùng; **không yêu cầu ảnh/video giấy tờ tùy thân làm yếu tố xác thực tài khoản**; lựa chọn từ chối cookies; lựa chọn **"không theo dõi"**; công khai chính sách bảo mật + cơ chế truy cập/sửa/xoá. NĐ330 Đ.65 phạt 50–70 triệu (k.1) và 70–150 triệu (k.2), áp dụng cả "nền tảng nội dung số"; k.2.a làm rõ vi phạm là bắt ảnh giấy tờ tùy thân "làm điều kiện bắt buộc để xác thực tài khoản sử dụng thông thường **trong các trường hợp pháp luật chuyên ngành không có yêu cầu**". Mini App thường không được làm MXH (CS 4.6) nên ít khi thuộc Đ.29, nhưng [KHUYẾN NGHỊ] vẫn áp các thực hành ở Đ.29 k.3, 4, 6 vì chúng trùng yêu cầu của Zalo.
- **Đ.28** (quảng cáo): dùng dữ liệu để quảng cáo/cá nhân hoá phải có đồng ý; cho phép từ chối nhận quảng cáo; quảng cáo theo hành vi chỉ thu thập qua theo dõi web/app khi có đồng ý (Đ.28 k.3, 5, 8 L91).

## 10. Chế tài [LUẬT]

Trần theo luật (Đ.8 L91): mua bán dữ liệu — **10 lần khoản thu**; vi phạm chuyển xuyên biên giới (tổ chức) — **5% doanh thu năm trước**; hành vi khác — **3 tỷ đồng**; cá nhân = **½** mức tổ chức. Có thể bị truy cứu hình sự và phải bồi thường (Đ.8 k.1).

Mức cụ thể theo **NĐ330** (mức trong Mục 6 áp dụng cho **tổ chức**; cá nhân = ½ — Đ.7; thời hiệu **01 năm** — Đ.3):

| Hành vi (Mini App hay gặp) | Mức phạt (tổ chức) | Điều NĐ330 |
|---|---|---|
| Xử lý vượt phạm vi/mục đích; lưu quá thời hạn cần thiết | 20–40 triệu | Đ.39 k.1 |
| Xử lý khi chưa có đồng ý; ép đồng ý mục đích khác; **mặc định đồng ý / chỉ dẫn gây hiểu lầm**; đồng ý không kiểm chứng được; thiếu thông tin minh bạch; không theo từng mục đích; **không lưu nhật ký đồng ý**; không báo là dữ liệu nhạy cảm | 30–50 triệu | Đ.43 k.1 |
| Tiếp tục xử lý sau yêu cầu ngừng; **coi im lặng là đồng ý** | 50–70 triệu | Đ.43 k.2 |
| Không có quy trình/biểu mẫu thực hiện quyền; không phản hồi trong 02 ngày làm việc | 10–20 triệu | Đ.44 k.1 |
| Không thực hiện đúng hạn 15/10/20 ngày | 30–40 triệu | Đ.44 k.3 |
| Cản trở rút đồng ý; không ngừng xử lý sau khi rút | 20–30 triệu | Đ.45 k.1 |
| Không báo lý do khi không xoá được; xoá không an toàn | 10–30 triệu | Đ.51 k.1 |
| Không xoá khi luật yêu cầu; không yêu cầu bên xử lý/bên thứ ba xoá | 30–50 triệu | Đ.51 k.2 |
| Báo cơ quan chuyên trách **chậm hơn 72 giờ** | 40–60 triệu | Đ.54 k.3 |
| Không lập/không nộp DPIA trong 60 ngày; không cập nhật | 20–30 triệu (+ có thể buộc **dừng xử lý** tới khi nộp xong) | Đ.55 k.1, k.3.b |
| Không lập/nộp hồ sơ chuyển xuyên biên giới | 30–50 triệu | Đ.56 k.1 |
| Chuyển xuyên biên giới không hợp đồng/không đồng ý/không bảo mật | 50–100 triệu | Đ.56 k.2 |
| Chuyển xuyên biên giới không hồ sơ/khai sai **dẫn đến lộ dữ liệu** ≥ 10.000 công dân VN | 1–5% doanh thu tại VN năm tài chính trước, theo số chủ thể bị lộ; không có doanh thu VN hoặc mức % < 3 tỷ ⇒ 200 triệu–3 tỷ | Đ.56 k.3–4 |
| DPO không đủ điều kiện / không có văn bản chỉ định | 20–30 triệu | Đ.57 k.2 |
| App thu vị trí mà không thông báo / không có tùy chọn theo dõi vị trí; sự cố vị trí/sinh trắc không báo trong 72 giờ | 50–70 triệu | Đ.70 k.1 |

Ngoài tiền phạt: buộc xoá dữ liệu thu trái phép, nộp lại khoản thu, công khai xin lỗi, đình chỉ hoạt động (tùy điều). Zalo còn có thể gỡ/hạn chế Mini App (ĐK 11.2) [ZALO].

## 11. Checklist thực hành cho Mini App

**Tối thiểu hoá & lập bản đồ dữ liệu** [KHUYẾN NGHỊ trừ khi ghi khác]
- [ ] Bảng dữ liệu: trường · cơ bản/nhạy cảm (Đ.3/Đ.4 NĐ356) · mục đích · cơ sở (đồng ý / thực hiện thoả thuận Đ.19 k.1.d / luật khác Đ.19 k.1.đ) · nơi lưu (phải ở VN — ĐK 5.3.3.b) · thời hạn · bên nhận · hành động khi rút đồng ý.
- [ ] Không thu trường nào không trả lời được "tính năng nào không chạy nếu thiếu nó" (Đ.3 k.2 L91 [LUẬT]; CS 7 [ZALO]).
- [ ] Không yêu cầu **ảnh CCCD** trừ khi luật chuyên ngành bắt buộc (ngân hàng, viễn thông, chứng khoán…) và đã có pháp chế duyệt (Đ.29 k.2 L91; NĐ330 Đ.65 k.2.a).

**Đồng ý (Đ.9 L91, Đ.6 NĐ356)**
- [ ] Màn hình giải thích **trước** popup quyền của Zalo, đúng ngữ cảnh tính năng (CS 6.1 [ZALO]).
- [ ] Nêu đủ: dữ liệu gì · để làm gì · ai là bên kiểm soát (tên doanh nghiệp) · quyền của người dùng · (nên có) lưu bao lâu, có chia sẻ không.
- [ ] Mỗi mục đích một lựa chọn; **không tick sẵn**; nút "Đồng ý" và "Không đồng ý" **ngang hàng thị giác**; luôn có lối thoát/thay thế (nhập tay thay vì định vị).
- [ ] Dữ liệu nhạy cảm có dòng: "Đây là **dữ liệu cá nhân nhạy cảm**".
- [ ] Backend lưu **bản ghi đồng ý** (mẫu §12).
- [ ] Đổi mục đích ⇒ xin đồng ý mới.

**Quyền chủ thể**
- [ ] Màn hình "Quyền riêng tư": xem dữ liệu, sửa hồ sơ, **rút từng đồng ý**, **xoá tài khoản/dữ liệu** tự phục vụ (ĐK 5.3.3.d [ZALO]).
- [ ] Kênh nhận yêu cầu khác (email/hotline/OA) + quy trình nội bộ, phân công bộ phận (Đ.5 k.1 NĐ356).
- [ ] SLA trong ticket: phản hồi 2 ngày làm việc; xoá 20 ngày (30 nếu qua bên thứ ba); rút/hạn chế 15 (20); xem/sửa 10 (15).
- [ ] Báo Zalo trong 72 giờ khi nhận yêu cầu hợp lệ (DPA 2.1 [ZALO]).
- [ ] Xử lý webhook `user.revoke.consent` (xác minh chữ ký `X-ZEvent-Signature` — xem skill `zmp-backend-security`): dừng xử lý, xoá dữ liệu dựa trên đồng ý, khử nhận dạng phần phải giữ theo luật/hợp đồng, ghi audit.
- [ ] Không xoá được phần nào ⇒ gửi người dùng lý do (Đ.14 k.5 L91).
- [ ] Xoá phủ: DB, replica, object storage, cache, queue, log, analytics, vendor; nêu chu kỳ xoá khỏi backup trong chính sách.

**Bảo mật & hồ sơ**
- [ ] Backend/DB/log chứa dữ liệu từ Zalo đặt tại VN (ĐK 7.5 [ZALO]).
- [ ] Mã hoá khi lưu & truyền trên cloud, phân quyền truy cập (Đ.12 k.4 NĐ356).
- [ ] Dữ liệu nhạy cảm có phân quyền + quy trình riêng (Đ.4 k.2 NĐ356).
- [ ] Nhật ký xử lý dữ liệu (DPA 2.1 [ZALO]).
- [ ] Hợp đồng xử lý dữ liệu với mọi vendor; vendor ở nước ngoài ⇒ hồ sơ chuyển xuyên biên giới + pháp chế duyệt.
- [ ] Đã xác định có phải làm **DPIA** (60 ngày) và chỉ định **DPO** không (§8).
- [ ] Quy trình sự cố: biên bản, báo cơ quan ≤ 72h (Mẫu 08), báo người dùng ≤ 72h nếu vị trí/sinh trắc, báo Zalo ≤ 24h nếu ở vai trò bên xử lý, lưu hồ sơ ≥ 5 năm.

**Minh bạch**
- [ ] Chính sách quyền riêng tư + Điều khoản **riêng của Mini App**, tiêu đề có tên Mini App, nêu đơn vị kinh doanh (CS 4.8 [ZALO]), mở được **trong** app (popup/trang nhúng — CS 4.1 [ZALO]).
- [ ] Thông tin nhà phát triển + kênh hỗ trợ/khiếu nại hiển thị trong app (ĐK 5.5 [ZALO]).

## 12. Mẫu kỹ thuật tối thiểu

```ts
// Consent record persisted server-side (proof of consent: who, when, what — Đ.6 k.1–2 NĐ356)
export interface ConsentRecord {
  zaloUserId: string;          // resolved server-side, never trusted from client
  purpose: string;             // one purpose per record, e.g. "location_nearby_store"
  dataCategories: string[];    // e.g. ["location"]
  sensitive: boolean;          // true => UI showed the "sensitive data" notice (Đ.6 k.4 NĐ356)
  granted: boolean;
  consentTextVersion: string;  // hash/version of the exact text shown
  policyVersion: string;       // privacy policy version at that time
  appVersion: string;
  channel: "mini_app_ui";
  createdAt: string;           // ISO timestamp
  revokedAt?: string;
}
```

```tsx
// Purpose-specific consent step shown BEFORE calling the Zalo permission API.
// Plain React; replace elements with your UI kit. Never pre-check, keep both choices equally visible.
import { useState } from "react";

type Props = {
  title: string;
  dataLabel: string;     // "Vị trí hiện tại"
  purpose: string;       // "Sắp xếp cửa hàng theo khoảng cách"
  controller: string;    // legal entity name
  retention: string;     // "Không lưu, chỉ dùng cho lần tìm này"
  sensitive?: boolean;
  onAccept: () => void;  // record consent, then call the SDK API
  onDecline: () => void; // offer an alternative path (e.g. manual input)
};

export function ConsentStep(p: Props) {
  const [checked, setChecked] = useState(false); // not pre-checked (Đ.6 k.3 NĐ356)
  return (
    <section>
      <h2>{p.title}</h2>
      {p.sensitive && <p><strong>Đây là dữ liệu cá nhân nhạy cảm.</strong></p>}
      <ul>
        <li>Dữ liệu: {p.dataLabel}</li>
        <li>Mục đích: {p.purpose}</li>
        <li>Bên kiểm soát dữ liệu: {p.controller}</li>
        <li>Thời hạn lưu: {p.retention}</li>
        <li>Bạn có thể rút lại đồng ý bất cứ lúc nào trong mục Quyền riêng tư.</li>
      </ul>
      <label>
        <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
        Tôi đồng ý cho mục đích trên
      </label>
      <button disabled={!checked} onClick={p.onAccept}>Đồng ý</button>
      <button onClick={p.onDecline}>Không đồng ý</button>
    </section>
  );
}
```

## 13. Dàn ý Chính sách quyền riêng tư (MẪU — không phải tư vấn pháp lý)

> **ĐÂY LÀ MẪU DÀN Ý.** Điền theo thực tế xử lý dữ liệu của bạn và cho pháp chế rà soát. Không sao chép nguyên văn sang sản phẩm.

```
CHÍNH SÁCH QUYỀN RIÊNG TƯ CỦA MINI APP "<Tên Mini App>"
Phiên bản <x.y> — hiệu lực từ <dd/mm/yyyy>

1. Bên kiểm soát dữ liệu
   - Tên doanh nghiệp/hộ kinh doanh, mã số DN/HKD, địa chỉ, SĐT, email
   - Bộ phận/nhân sự bảo vệ dữ liệu cá nhân (nếu có) và cách liên hệ
2. Phạm vi áp dụng
   - Áp dụng cho Mini App "<Tên>" chạy trên nền tảng Zalo; quan hệ với Zalo Platforms
     (Zalo là nền tảng; <Doanh nghiệp> là bên kiểm soát dữ liệu do Mini App thu thập)
3. Dữ liệu chúng tôi xử lý (bảng)
   | Dữ liệu | Cơ bản/Nhạy cảm | Nguồn (Zalo cung cấp khi bạn cho phép / bạn nhập) | Mục đích | Cơ sở (đồng ý / thực hiện hợp đồng / pháp luật) | Thời hạn lưu |
   Ví dụ dòng: Tên & ảnh đại diện Zalo; Số điện thoại; Vị trí (NHẠY CẢM); Địa chỉ giao hàng; Lịch sử đơn hàng; Dữ liệu sử dụng/analytics (nêu rõ nếu theo dõi hành vi)
4. Cách chúng tôi xin và ghi nhận sự đồng ý
   - Theo từng mục đích; không mặc định; cách rút lại đồng ý
5. Chia sẻ dữ liệu
   - Danh sách bên nhận (đơn vị vận chuyển, thanh toán, hạ tầng…) và mục đích
   - Không bán dữ liệu cá nhân
6. Nơi lưu trữ và chuyển dữ liệu ra nước ngoài
   - Lưu trữ tại Việt Nam; nêu rõ nếu có bên xử lý ở nước ngoài và căn cứ
7. Thời hạn lưu trữ và xoá
   - Theo từng loại dữ liệu; chu kỳ xoá khỏi bản sao lưu; dữ liệu phải giữ theo pháp luật/hợp đồng
8. Quyền của bạn
   - Được biết; đồng ý/không đồng ý/rút lại; xem, chỉnh sửa; yêu cầu cung cấp, xoá,
     hạn chế, phản đối; khiếu nại, tố cáo, khởi kiện; yêu cầu biện pháp bảo vệ
   - Cách thực hiện: màn hình "Quyền riêng tư" trong Mini App + kênh <email/hotline/OA>
   - Thời hạn phản hồi và xử lý (theo Nghị định 356/2025/NĐ-CP)
9. Dữ liệu vị trí (nếu có)
   - Khi nào thu, dùng làm gì, cách bật/tắt
10. Dữ liệu của trẻ em (nếu có)
11. Bảo mật dữ liệu
    - Biện pháp chính (mã hoá, phân quyền, nhật ký)
12. Sự cố dữ liệu
    - Cam kết thông báo theo quy định
13. Thay đổi chính sách
    - Cách thông báo; xin lại đồng ý khi mục đích thay đổi
14. Liên hệ & khiếu nại
15. Căn cứ pháp lý
    - Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15; Nghị định 356/2025/NĐ-CP;
      văn bản sửa đổi, hướng dẫn liên quan
```

Điều khoản sử dụng của Mini App (dàn ý ngắn, MẪU): bên cung cấp dịch vụ & thông tin liên hệ · mô tả dịch vụ · tài khoản/liên kết tài khoản · đặt hàng, giá, thanh toán (Checkout SDK), giao nhận, đổi trả · quyền & nghĩa vụ hai bên · hành vi bị cấm · sở hữu trí tuệ · giới hạn trách nhiệm · khiếu nại & giải quyết tranh chấp · luật áp dụng · số phiên bản & ngày hiệu lực.

## 14. Còn mở — hỏi pháp chế / kiểm tra lại

1. Phạm vi thực tế của Đ.4 k.1.l NĐ356 (analytics/event log có phải dữ liệu nhạy cảm) — ảnh hưởng thông báo nhạy cảm và miễn trừ DPIA.
2. Mini App có là "nền tảng ứng dụng di động" (Đ.31 k.3.b) hay "dịch vụ truyền thông trực tuyến / nền tảng nội dung số" (Đ.29 L91, Đ.65 NĐ330) không.
3. Vai trò pháp lý giữa nhà phát triển và Zalo: ĐK 6.13 nói Zalo Platforms là bên kiểm soát với dữ liệu của họ và "có thể tồn tại một hoặc nhiều Bên Kiểm Soát"; DPA có cả vai trò bên kiểm soát (Điều 3) và bên xử lý (Điều 4, mục 4.6 gọi Nhà phát triển Mini App tích hợp tính năng Platform là "Bên Xử Lý"). Xác định vai trò của bạn cho từng luồng dữ liệu.
4. Văn bản gốc NĐ392/2026 và Nghị quyết 22/2026/NQ-CP (thủ tục nộp hồ sơ) — mới thấy qua luatvietnam.
5. URL Cổng thông tin quốc gia về BVDLCN đang vận hành.
6. Cách tính "ngày" trong Đ.5 NĐ356.
