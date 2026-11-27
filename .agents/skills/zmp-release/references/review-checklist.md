# Checklist xét duyệt Zalo Mini App (PASS/FAIL)

Mục đích: rà soát trước mỗi lần gửi duyệt; mỗi mục là một câu hỏi có/không. FAIL ở mục `[ZALO]` gần như chắc chắn bị từ chối; FAIL ở mục `[KHUYẾN NGHỊ]` là rủi ro.

Nguồn:
- `/docs/MA/intro/censorship-overview`, `/docs/MA/intro/public-mini-program`, `/docs/MA/intro/request-permission`, `/docs/MA/intro/zalo-mini-program-design-guidelines`, `/docs/MA/intro/getting-started`, `/docs/MA/intro/getting-started/frequently-solved-issues` (cập nhật 9/11/2026)
- `/docs/MA/api/zalo/followOA`, `/docs/MA/api/permission/requestSendNotification` (9/11/2026)
- **CS** = Chính sách kiểm duyệt Mini App: `https://miniapp.zaloplatforms.com/documents/zalo-mini-app-censorship-policy/`
- **ĐK** = Điều khoản sử dụng Zalo Mini App: `https://miniapp.zaloplatforms.com/documents/zalo-mini-app-developer-program-agreement/` (cập nhật 25/09/2026)
- **DM** = Danh mục hàng hoá/dịch vụ cấm, hạn chế, có điều kiện: `.../zalo-mini-app-developer-program-agreement/regulated-products-and-services/` (15/04/2025)
- **DPA** = Thoả thuận xử lý dữ liệu cá nhân công khai: `.../zalo-mini-app-developer-program-agreement/public-dpa/` (4/12/2025)
- **XT** = Quy trình xác thực: `.../zalo-mini-app-developer-program-agreement/mini-app-verification/` (4/12/2025)
- Pháp luật: xem `pdpd-compliance.md`

Kiểm chứng: 2026-11-27

> Khi tài liệu mâu thuẫn: **ĐK nói nó ưu tiên** "Điều khoản, tiêu chuẩn, hướng dẫn dành cho Nhà phát triển" hơn bản thân ĐK, và cả hai hơn "Chính sách, FAQ và hướng dẫn khác" (ĐK 2.2.2). Ta theo CS + ĐK hơn trang docs tóm tắt.

---

## A. Điều kiện tiên quyết

| # | Kiểm tra | Nguồn |
|---|---|---|
| A1 | Mini App đã **xác thực KYB** (OA đã xác thực hoặc bộ tài liệu) | [ZALO] `intro/public-mini-program`, XT |
| A2 | Ngành có điều kiện → đã nộp **giấy phép con** tương ứng (danh sách trong XT) | [ZALO] XT, CS 9.3 |
| A3 | Hàng hoá/dịch vụ **không** thuộc danh mục cấm; nếu hạn chế/có điều kiện thì đủ giấy tờ (nhóm này còn **bị hạn chế hiển thị**; thuốc/dược phẩm/vắc xin… **không được có chức năng mua bán**) | [ZALO] DM |
| A4 | Có bản **Testing** (chỉ Testing gửi duyệt được) | [ZALO] `intro/public-mini-program` |
| A5 | Không phải game, không cạnh tranh trực tiếp Zalo Ads/sản phẩm Zalo (Zalo, Báo Mới, Zing MP3, Zing TV…) | [ZALO] DM mục III, CS 4.6 |

## B. Metadata / thông tin hiển thị (tên, logo, mô tả)

| # | Kiểm tra | Nguồn |
|---|---|---|
| B1 | Logo **chính chủ**, không dùng logo app/nhãn hàng khác; có logo | [ZALO] CS 1.1 |
| B2 | Logo liên quan chức năng; **không chứa SĐT, QR code**; **không nền trong suốt** | [ZALO] CS 1.2 |
| B3 | Tên phản ánh đúng chức năng | [ZALO] CS 2.1, ĐK 5.3.1.a |
| B4 | Tên **không viết hoa toàn bộ**; chỉ viết hoa chữ đầu, tên riêng doanh nghiệp, địa danh | [ZALO] CS 2.2, ĐK 5.3.1.f |
| B5 | Tên **không** là danh từ chung/từ khoá chung; **không chứa "App", "Mini App", "Zalo"**, ký tự `# $ @ !`, emoji, biểu tượng | [ZALO] CS 2.2, ĐK 5.3.1.g |
| B6 | Tên có tiền tố/hậu tố giúp phân biệt và xác định **đơn vị sở hữu** | [ZALO] CS 2.2 |
| B7 | Tên/logo không chứa nhãn hiệu của doanh nghiệp khác hay tên/biểu tượng Mini App khác khi chưa được uỷ quyền bằng văn bản; nếu tên là nhãn hiệu đã đăng ký → nộp giấy tờ | [ZALO] ĐK 5.3.1.b–c, CS 2.2 |
| B8 | Có mô tả; mô tả đúng **chức năng, đối tượng, mục đích** | [ZALO] CS 3.1 |
| B9 | Mô tả **không chứa đường liên kết**, nội dung trái thuần phong mỹ tục/bị cấm | [ZALO] CS 3.2 |
| B10 | Tên, mô tả, logo **nhất quán** với nhau và với danh mục đã đăng ký | [ZALO] ĐK 5.3.1.a, `intro/public-mini-program` |
| B11 | Đã chốt kỹ tên/mô tả/logo/banner/loại hình sở hữu/danh mục — đổi sau khi tạo phải tạo ticket | [ZALO] `intro/getting-started` |

## C. Nội dung & chính sách

| # | Kiểm tra | Nguồn |
|---|---|---|
| C1 | **Không điều hướng ra liên kết ngoài Mini App**, trừ hiển thị Chính sách bảo mật/Điều khoản; trường hợp đó phải **ẩn/vô hiệu hoá nút dẫn ra ngoài hoặc nhúng tài liệu trong Mini App dạng popup** | [ZALO] CS 4.1, ĐK 7.3, 8.2.j, `censorship-overview` |
| C2 | Không khuyến khích tải ứng dụng riêng / chia sẻ không liên quan | [ZALO] CS 4.1, `intro/public-mini-program` |
| C3 | **Không đăng nhập bằng Google, Facebook…** (mọi tài khoản MXH khác ngoài Zalo đều bị cấm) | [ZALO] CS 4.1, ĐK 5.4.a |
| C4 | Nội dung hợp pháp, không sai lệch/lừa đảo/giả mạo; không mạo danh Zalo, ZaloPay, VNG, cơ quan nhà nước | [ZALO] CS 4.2, ĐK 7.3 |
| C5 | **Không tự treo banner quảng cáo**/kiếm tiền chưa được Zalo chấp thuận | [ZALO] CS 4.3 |
| C6 | Không mua bán vật phẩm ảo, đơn vị ảo game, tiền điện tử, NFT chưa phép; **không bán nội dung số/tiện ích số** (khoá học online, gói nhạc, gói phim…). Được: giao dịch gắn dịch vụ thực tế (giặt sấy, thuê tủ, trạm sạc…) | [ZALO] CS 4.4 |
| C7 | **Không có tính năng Rút tiền/Trả thưởng** | [ZALO] CS 4.5 |
| C8 | **Không có tính năng mạng xã hội** (đăng post, video, like, comment…) | [ZALO] CS 4.6 |
| C9 | Ảnh tải được, font đọc được | [ZALO] CS 4.7 |
| C10 | Chính sách – Điều khoản **không chung chung**; tiêu đề ghi rõ là của Mini App "<Tên Mini App>"; nêu rõ **đơn vị kinh doanh** | [ZALO] CS 4.8 |
| C11 | App **hiển thị thông tin nhà phát triển**: tên, mã số DN/HKD (hoặc cơ quan quản lý / số CCCD nếu cá nhân), địa chỉ, SĐT, mô tả hàng hoá/dịch vụ, **số phiên bản Mini App**, phương thức hỗ trợ & tiếp nhận khiếu nại | [ZALO] ĐK 5.5.a–b |
| C12 | Có phát sinh đơn hàng + thanh toán + hiển thị giá ⇒ **bắt buộc tích hợp Checkout SDK**; chưa tích hợp thì **ẩn giá** và đổi nút mua thành "Liên hệ"/"Tư vấn" | [ZALO] CS 8, `intro/getting-started` |
| C13 | Không thu thập thông tin thẻ/tài khoản không an toàn; không mời thanh toán tới bên thứ ba nặc danh | [ZALO] ĐK 7.7 |
| C14 | Không dùng iframe/cờ bật-tắt ẩn để thay đổi tính năng nhằm vượt kiểm duyệt | [ZALO] ĐK 7.3 |
| C15 | Campaign/sự kiện có thời hạn: ghi rõ thời gian bắt đầu–kết thúc **khi gửi yêu cầu xét duyệt phiên bản** (mô tả version); [KHUYẾN NGHỊ] hiển thị cả trên UI | [ZALO] CS 9.4 |

## D. Kỹ thuật & hiệu năng

| # | Kiểm tra | Nguồn |
|---|---|---|
| D1 | **Mọi tính năng hoạt động**; không tính năng ở trạng thái **Demo**/"đang phát triển" | [ZALO] CS 5.1 |
| D2 | Không treo, không màn hình trắng/tối, không crash hoặc gây crash Zalo | [ZALO] CS 5.2, `intro/public-mini-program` |
| D3 | Thời gian tải Mini App/tính năng **không > 10 giây**; mục tiêu **LCP < 2,5 s**, **PageLoad < 1,5 s** | [ZALO] CS 5.3 |
| D4 | Có phản hồi loading khi xử lý **> 300 ms** | [ZALO] `censorship-overview` (mục UI) |
| D5 | API server dùng **HTTPS + chứng chỉ SSL hợp lệ** | [ZALO] `censorship-overview` |
| D6 | Gói ≤ **10MB**, mỗi file ≤ **3MB** (deploy sẽ báo `The file size is too large.`) | [ZALO] `frequently-solved-issues` |
| D7 | Không mã độc, không dẫn tới link chứa mã độc; không fingerprinting/tracking bí mật | [ZALO] CS 7, ĐK 7.6 |
| D8 | Định danh người dùng theo **chuẩn Authentication của Zalo** | [ZALO] `intro/public-mini-program` |
| D9 | Link đặt trong app mở được trên trình duyệt bên thứ ba (Safari, Chrome…) | [ZALO] ĐK 5.5 |
| D10 | Hệ thống tiếp nhận dữ liệu cá nhân từ Platform **đặt trong lãnh thổ Việt Nam / IP Việt Nam** | [ZALO] ĐK 5.3.3.b, 7.5; DPA 2.2 |
| D11 | Đã chạy luồng chính trên **máy thật iOS + Android** (bản Testing — chỉ tài khoản Developer/Admin mở được, `publish-flow.md` §3); đã lên kế hoạch test lại bằng **tài khoản Zalo thường** ngay sau publish | [KHUYẾN NGHỊ] — Admin/Developer dùng được mọi API kể cả chưa xin quyền (`frequently-solved-issues`) nên test bằng Admin không phát hiện thiếu quyền; trước khi gửi, đối chiếu F1 |
| D12 | Không còn `console.log` lộ dữ liệu cá nhân/token; không có secret trong bundle | [KHUYẾN NGHỊ] bảo mật cơ bản; chi tiết ở skill `zmp-backend-security` |
| D13 | Mất mạng/lỗi API có thông báo và lối thoát | [ZALO] Design Guidelines ("Hiển thị điều gì đang diễn ra") |

## E. UX / thiết kế (Design Guidelines)

| # | Kiểm tra | Nguồn |
|---|---|---|
| E1 | Mỗi màn hình **tối đa 01 hành động chính** | [ZALO] `censorship-overview` |
| E2 | Vùng chạm tối thiểu **44 × 44 pt** | [ZALO] `censorship-overview` (Design Guidelines nói 7–9 mm) |
| E3 | Bottom navigation **≤ 4 tab** | [ZALO] `censorship-overview`, Design Guidelines |
| E4 | **Không đặt phần tử thao tác dưới/che menu Zalo cố định góc trên phải**; kiểm tra nút gần menu vẫn chạm được | [ZALO] `censorship-overview`, Design Guidelines |
| E5 | Chọn màu menu sáng/tối đủ tương phản với header | [ZALO] Design Guidelines |
| E6 | Trang phụ có nút "trở lại" góc trên trái (Android); không chặn vuốt back iOS | [ZALO] Design Guidelines (khuyến nghị) |
| E7 | Có trạng thái tải, kết quả (modal/popup/trang kết quả) và thông báo lỗi rõ ràng; hạn chế loading dạng modal chặn toàn trang | [ZALO] Design Guidelines |
| E8 | Giảm nhập liệu: dùng API (vị trí, camera) hoặc lựa chọn thay vì gõ | [ZALO] Design Guidelines |
| E9 | Màn hình khởi động (logo + tên) là mặc định, **không thay đổi/ẩn được** — đừng làm splash trùng lặp gây chậm | [ZALO] Design Guidelines; [KHUYẾN NGHỊ] phần "đừng làm trùng" |
| E10 | **Không giả mạo giao diện xin quyền của nền tảng** | [ZALO] CS 6.2 |
| E11 | Không dùng giao diện "đánh lạc hướng, ẩn thông tin bất lợi, ép buộc đồng ý, tự động chọn tham gia" | [ZALO] ĐK 7.3 |

## F. Quyền & xin quyền

**Quyền phải được Zalo duyệt** (bảng "Cần cho phép từ" = `Zalo` hoặc `Zalo & User` trong `intro/request-permission`) [ZALO]:

| Quyền | Cho phép từ | API tương ứng (suy ra theo tên) |
|---|---|---|
| Shortcut | Zalo | `createShortcut` |
| Lấy thông tin network | Zalo | `getNetworkType` |
| Giữ màn hình luôn bật | Zalo | `keepScreen` |
| Native storage | Zalo | nhóm `nativeStorage` |
| Lưu ảnh vào điện thoại | Zalo | `saveImageToGallery` |
| Rung | Zalo | `vibrate` |
| Vị trí | Zalo & User | `getLocation` |
| Camera | Zalo | `requestCameraPermission` |
| Số điện thoại | Zalo & User | `getPhoneNumber` |
| Mở Scan QR Code | Zalo | `scanQRCode` |

Trang `frequently-solved-issues` còn liệt kê **`openMediaPicker`** trong nhóm phải xin quyền (không có trong bảng trên) ⇒ ta coi là **phải xin**. Danh sách quyền hiện hành của chính Mini App: xem trang Quyền Mini App trong console hoặc Open API `appPermission` (trả về `status`, `consentText`).

| # | Kiểm tra | Nguồn |
|---|---|---|
| F1 | Mọi quyền "Zalo"/"Zalo & User" mà code dùng đã **khai báo**, trạng thái `APPROVED` hoặc đang gửi kèm bản này | [ZALO] `request-permission`, `frequently-solved-issues` |
| F2 | Chỉ xin quyền **cần cho tính năng**, phù hợp loại hình dịch vụ đã khai báo | [ZALO] `censorship-overview`, ĐK 5.3.3.a |
| F3 | **Không hiện consent ngay khi vừa vào Mini App**; xin đúng ngữ cảnh, sau khi người dùng thao tác | [ZALO] CS 6.1, 6.3; `request-permission` |
| F4 | Trước popup có **giải thích mục đích** bằng UI của app | [ZALO] CS 6.1; `api/zalo/followOA`, `api/permission/requestSendNotification` ("sẽ từ chối xét duyệt… không nêu được mục đích xin quyền") |
| F5 | Có lựa chọn **từ chối**; từ chối vẫn dùng được các tính năng không liên quan | [ZALO] CS 6.1, 6.3 |
| F6 | Từ chối quyền ⇒ app **không tự đóng, tự thoát**, và **ngừng xử lý** dữ liệu liên quan | [ZALO] ĐK 5.3.3.b |
| F7 | **Không bắt đăng ký/đăng nhập để dùng Mini App** (trừ app nội bộ trường học/công ty/tổ chức — phải giải thích rõ lý do và truy cập qua deep link/QR/shortcut) | [ZALO] CS 6.4, `frequently-solved-issues` |
| F8 | Liên kết SĐT Zalo với tài khoản có sẵn ⇒ đặt tên là **"Liên kết tài khoản"**, thực hiện **sau** khi đăng nhập thành công; đã liên kết thì không bắt đăng nhập lại | [ZALO] CS 6.5, ĐK 5.4.c |
| F9 | API truy xuất thông tin cá nhân (tên/ảnh, SĐT, vị trí) chỉ gọi khi có tương tác cụ thể; không tự hiển thị dữ liệu khi chưa có ngữ cảnh | [ZALO] CS 6.3 |
| F10 | `followOA` / `interactOA` / `requestSendNotification` có nêu rõ mục đích | [ZALO] CS 6 (áp dụng cho "Gửi thông báo", "Quan tâm OA", "Tương tác OA"); trang API dẫn "chính sách điều 3.3.4" — số điều này **không còn khớp** ĐK hiện hành (nay là 5.3.3) |

**Chuẩn bị hồ sơ khai báo quyền** (console: Quyền Mini App → chọn quyền → "Mô tả lý do & hình ảnh" → nội dung hiển thị cho người dùng (tùy chọn)) [ZALO] `request-permission`; ĐK 5.3.3.a yêu cầu nêu "mục đích, hoàn cảnh, kịch bản":

| Trường | Viết gì [KHUYẾN NGHỊ trừ khi ghi khác] |
|---|---|
| Lý do | Tính năng nào, màn hình nào, người dùng làm gì thì mới gọi API; dữ liệu dùng để làm gì; có lưu không, bao lâu; có chia sẻ bên thứ ba không |
| Hình ảnh | Ảnh chụp **màn hình giải thích trước popup** + **màn hình tính năng** dùng dữ liệu + (nếu có) luồng khi từ chối; đánh số theo thứ tự thao tác |
| Nội dung cho người dùng (`consentText`) | 1–2 câu: "<Tên app> dùng <dữ liệu> để <mục đích>." Khớp với chính sách quyền riêng tư |
| Ghi chú khi gửi duyệt | Đường đi tới tính năng; tài khoản test nếu cần (ĐK 5.2.a) [ZALO] |

## G. Quyền riêng tư & pháp lý (chi tiết: `pdpd-compliance.md`)

| # | Kiểm tra | Nguồn |
|---|---|---|
| G1 | Chỉ thu thập dữ liệu cá nhân khi có **đồng ý rõ ràng, minh bạch**; không thu vượt phạm vi đã công bố | [ZALO] CS 7, `censorship-overview`; [LUẬT] Đ.9 Luật 91/2025 |
| G2 | Không chia sẻ dữ liệu cho bên thứ ba khi chưa thông báo/được đồng ý; bên thứ ba có chuẩn bảo mật tương đương | [ZALO] CS 7, ĐK 5.3.3.d |
| G3 | Có **Chính sách quyền riêng tư** + **Điều khoản** riêng của Mini App, mở được trong app (popup/trang nhúng) | [ZALO] CS 4.1, 4.8 |
| G4 | Có cơ chế để người dùng **tự xoá dữ liệu** đã chia sẻ cho Mini App và truy cập dữ liệu của mình | [ZALO] ĐK 5.3.3.d, 5.4.b |
| G5 | Đã xử lý webhook `user.revoke.consent` (người dùng rút đồng ý & xoá dữ liệu) | [ZALO] `openApis/open/webhook/eventRevokeAndRemoveUserData` |
| G6 | Dữ liệu trẻ em: có đồng ý của trẻ (khi luật yêu cầu) và người giám hộ | [ZALO] ĐK 5.3.3.c; [LUẬT] Đ.24 k.2 Luật 91 |
| G7 | Dữ liệu nhạy cảm (vị trí, CCCD, sinh trắc, tài chính…) được thông báo là nhạy cảm và có biện pháp bảo vệ | [ZALO] ĐK 5.3.3.c; [LUẬT] Đ.6 k.4 NĐ 356 |
| G8 | Xử lý & lưu trữ dữ liệu **trong lãnh thổ Việt Nam** | [ZALO] ĐK 5.3.3.b |

> ⚠️ Mâu thuẫn tài liệu: `censorship-overview` (9/11/2026) và Thoả thuận xử lý dữ liệu công khai của Zalo (4/12/2025) vẫn viện dẫn **Nghị định 13/2023/NĐ-CP** — văn bản này **đã hết hiệu lực từ 01/01/2026** (Đ.42 k.2 NĐ 356/2025). Ta tuân thủ khung pháp lý hiện hành (Luật 91/2025 + NĐ 356/2025 + NĐ 330/2026); nội dung yêu cầu của Zalo (đồng ý, minh bạch, không thu vượt phạm vi) vẫn áp dụng nguyên vẹn.

## H. Lý do bị từ chối thường gặp

Phần 1 — **chính thức** (các ô "Vi phạm" trong CS, gom nhóm):
1. Tính năng không dùng được hoặc ở trạng thái Demo (CS 5.1).
2. Consent xin quyền hiện **ngay khi vào app**, không rõ mục đích, không có "từ chối", hoặc bắt cấp quyền mới cho dùng (CS 6.1, 6.3).
3. Bắt đăng ký/đăng nhập để dùng app (CS 6.4).
4. Điều hướng ra ngoài, đăng nhập Google/Facebook, khuyến khích tải app riêng (CS 4.1).
5. Tên viết hoa toàn bộ / danh từ chung / chứa "App", "Zalo", emoji; logo không chính chủ, có SĐT/QR, nền trong suốt (CS 1–2).
6. Mô tả sai chức năng, thiếu mô tả, chứa link (CS 3).
7. Có giá + mua hàng nhưng chưa tích hợp Checkout SDK (CS 8).
8. Quảng cáo tự treo, vật phẩm ảo/nội dung số, rút tiền/trả thưởng, tính năng MXH (CS 4.3–4.6).
9. Chính sách/điều khoản chung chung, không nêu đơn vị kinh doanh (CS 4.8).
10. Thu thập dữ liệu không có đồng ý rõ ràng; chia sẻ cho bên thứ ba không thông báo (CS 7).
11. Tải > 10 s, treo, màn hình trắng (CS 5.2–5.3).
12. Chưa xác thực KYB hoặc thiếu giấy phép ngành (CS 9.2–9.3, XT).

Phần 2 — **kinh nghiệm cộng đồng** [KHUYẾN NGHỊ — nguồn cộng đồng (miniapp.vn, pandaloyalty.com) theo kit cũ, không trích nguyên văn chính sách; chưa kiểm lại 11/2026]: nút bấm không làm gì/link chết; thiếu màn hình giải thích trước popup; quy đổi điểm thành tiền mặt; thiếu giấy uỷ quyền thương hiệu.

## I. Khi bị từ chối

1. Đọc lý do (OA, Mini App Center, hoặc webhook `versions.review.done` với `status: -1` + `description`) [ZALO] `openApis/partner/webhook/eventReviewMiniApp`.
2. Đối chiếu với mục tương ứng ở trên; sửa **gốc rễ** rồi mới gửi lại — mỗi bản Testing tốn quota (60/tháng) [ZALO quota; KHUYẾN NGHỊ cách làm].
3. Deploy bản Testing mới → gửi duyệt, ghi rõ đã sửa gì trong mô tả.
4. Có quyền khiếu nại theo ĐK Điều 14; cần duyệt vì lý do đặc biệt: `hotrodoitac@zaloplatforms.com` (CS 5.1) [ZALO].
5. [KHUYẾN NGHỊ] Lưu lại lý do + cách sửa vào tài liệu nội bộ của dự án để không lặp lại.
