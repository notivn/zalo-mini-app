# Zalo Mini App Design Guidelines — luật thực thi & checklist duyệt UI

**Mục đích:** biến Design Guidelines + spec component + chính sách kiểm duyệt thành luật kiểm tra được, phân biệt rõ cái **bị kiểm khi duyệt** với cái **nên làm**.
**Nguồn:** `/docs/MA/intro/censorship-overview` (tiêu chí kiểm định UI), `/docs/MA/intro/zalo-mini-program-design-guidelines`, `/docs/MA/zaui/principles`, `/docs/MA/zaui/foundation/header`, `/docs/MA/zaui/layout/Header`, `/docs/MA/zaui/layout/BottomNavigation`, `/docs/MA/zaui/layout/Tabs`, `/docs/MA/zaui/form/Button`, `/docs/MA/zaui/form/Input`, `/docs/MA/zaui/overlay/Modal`, `/docs/MA/zaui/overlay/Sheet`, `/docs/MA/zaui/foundation/MiniAppLogo`, `/docs/MA/intro/request-permission`, `/docs/MA/devtools/app-config` (tất cả cập nhật 9/11/2026).
**Kiểm chứng:** 2026-11-27.

**Mức độ** (đi kèm nhãn nguồn `[ZALO]`/`[KHUYẾN NGHỊ]`):
- **[DUYỆT]** — ghi tên trong mục "Kiểm định thiết kế giao diện (UI)" hoặc mục khác của Chính sách kiểm duyệt → vi phạm có thể bị từ chối.
- **[CHUẨN]** — Design Guidelines / spec component viết "nên / không nên / bắt buộc". Chính sách nói kiểm UI "thực hiện theo bộ Zalo Mini App Design Guidelines", nên reviewer có thể nêu cả những điểm này.
- **[KHUYÊN]** — best practice, không có trong docs.

---

## A. Năm tiêu chí UI bị kiểm khi duyệt

`[ZALO]` `/docs/MA/intro/censorship-overview` — nguyên văn: *"Nội dung kiểm tra: thực hiện theo bộ Zalo Mini App Design Guidelines, tập trung các tiêu chí:"*

| # | Tiêu chí (nguyên văn) | Cách đạt trong code |
|---|---|---|
| A1 | "Cấu trúc thao tác rõ ràng, mỗi màn hình có tối đa 01 hành động chính" | Tối đa 1 `<Button variant="primary">` (hoặc 1 CTA nổi bật) mỗi màn; còn lại `secondary`/`tertiary` |
| A2 | "Kích thước tối thiểu vùng thao tác (tap target): 44 x 44 pt" | Phần tử chạm được ≥ 44×44 CSS px; `Button size="small"` (32px) / icon 24px cần vùng chạm bao ngoài (padding/`min-height: 44px`) |
| A3 | "Bottom navigation bar tối đa 04 tab" | `BottomNavigation` ≤ 4 `Item` (spec component ghi 4–6 → bỏ qua, theo 4) |
| A4 | "Có phản hồi loading khi thời gian xử lý vượt quá 300 miligiây" | `Button loading`, `Spinner`, skeleton tự dựng (prop `List loading` không vẽ gì), `Input.Search loading`, snackbar `type: "loading"` |
| A5 | "Không đặt phần tử thao tác che khuất khu vực menu Zalo cố định" | Chừa vùng góc trên phải; header tự dựng không đặt nút ở bên phải |

Tiêu chí liên quan ở mục khác của cùng chính sách `[ZALO]`: **[DUYỆT]** "Không có link điều hướng ngoài" (kiểm duyệt nội dung); **[DUYỆT]** "Mini App không crash, không treo"; **[DUYỆT]** "Chỉ yêu cầu các quyền cần thiết cho tính năng"; **[DUYỆT]** chất lượng kỹ thuật (thời gian phản hồi, dung lượng) đạt chuẩn.

Quy đổi pt → CSS px: trong webview 1 CSS px ≈ 1 pt (iOS) / 1 dp (Android) `[KHUYẾN NGHỊ]`. Design Guidelines ghi vùng chạm "từ 7 mm đến 9 mm là có thể chấp nhận được" `[ZALO]`; 44 pt trên iPhone (~163 pt/inch) ≈ 7 mm nên hai con số nhất quán `[KHUYẾN NGHỊ]` — dùng 44 làm số kiểm tra.

```tsx
// A4: hiện loading ngay khi bắt đầu thao tác, không đợi kết quả
const [submitting, setSubmitting] = useState(false);
const { openSnackbar } = useSnackbar();
async function onSubmit() {
  setSubmitting(true);
  try {
    await submitOrder();
    openSnackbar({ type: "success", text: "Đặt hàng thành công" });
  } catch {
    openSnackbar({ type: "error", text: "Chưa đặt được hàng. Vui lòng thử lại." });
  } finally {
    setSubmitting(false);
  }
}
// <Button fullWidth size="large" loading={submitting} onClick={onSubmit}>Đặt hàng</Button>
```

---

## B. Header & vùng menu Zalo

| Luật | Mức | Nguồn |
|---|---|---|
| Có menu cố định (Mini App Control: "menu", "close") ở góc trên phải **mọi màn hình**, không tuỳ biến được; **không đặt button hay thông tin nào phía dưới menu**; kiểm tra thực tế nút gần menu có khó chạm không | [DUYỆT] (A5) | `[ZALO]` Design Guidelines, foundation/header |
| Chọn màu menu sáng/tối phù hợp thiết kế, đảm bảo đủ tương phản | [CHUẨN] | `[ZALO]` Design Guidelines |
| Cụm title + icon chỉ có 2 màu **trắng hoặc đen**; màu nền navigation bar tuỳ ý; phối màu đủ tương phản | [CHUẨN] | `[ZALO]` foundation/header |
| **Không** thêm thanh điều hướng thứ hai ngay dưới header mặc định | [CHUẨN] | `[ZALO]` foundation/header |
| Ẩn header mặc định để dùng header tự dựng → nội dung phải khớp chiều cao header bar | [CHUẨN] | `[ZALO]` foundation/header |
| Nút trái: thường là "back", **chỉ ở trang thứ cấp**; hạn chế nút "home" ở vị trí này | [CHUẨN] | `[ZALO]` foundation/header |
| Tiêu đề ngắn gọn, dễ hiểu, hiển thị đầy đủ (tên màn hình / chức năng / tên Mini App) | [CHUẨN] | `[ZALO]` foundation/header |
| Header tự dựng (`<Header>` của ZaUI) cao 44px + safe area top, fixed → chừa `padding-top` | [KHUYÊN] | `[ZALO]` `zaui.css` |
| Đổi tiêu đề header native theo trang: `configAppView({ actionBar: { title } })` / `setNavigationBarTitle` | [KHUYÊN] | `[ZALO]` `/docs/MA/api/user-interface/view/configAppView` |

## C. Điều hướng

| Luật | Mức | Nguồn |
|---|---|---|
| Bottom nav ≤ 4 tab; mỗi tab có **icon + label** (label bắt buộc), badge tuỳ chọn neo góc trên phải icon | [DUYỆT] số tab · [CHUẨN] cấu tạo | `[ZALO]` censorship-overview, spec BottomNavigation |
| Luôn mở **tab đầu tiên** khi khởi động; mỗi lần chỉ 1 tab active; quay lại tab → về đúng vị trí đã tương tác (scroll, sheet, tab con); được phép reset nếu hợp lý hơn | [CHUẨN] | `[ZALO]` spec BottomNavigation |
| Hành vi giống nhau trên Android và iOS | [CHUẨN] | `[ZALO]` spec BottomNavigation |
| Giữ nút "trở lại" góc trên trái các trang phụ cho Android; iOS back bằng vuốt từ mép trái → không chặn cử chỉ vuốt cạnh | [CHUẨN] | `[ZALO]` Design Guidelines |
| Người dùng luôn biết mình đang ở đâu (title, tab active) | [CHUẨN] | `[ZALO]` Design Guidelines |
| Tabs: ≥ 2 tab, số tab cố định, nội dung mỗi tab ngắn | [CHUẨN] | `[ZALO]` spec Tabs |
| Trang trong tab: `Page restoreScroll`; trang thường: `restoreScrollOnBack` | [KHUYÊN] | `[ZALO]` Page tips |

## D. Nhập liệu & vùng chạm

| Luật | Mức | Nguồn |
|---|---|---|
| Tap target ≥ 44×44 pt | [DUYỆT] | `[ZALO]` censorship-overview |
| **Giảm nhập liệu**: dùng API sẵn có (vị trí, camera/QR, thông tin Zalo) thay vì bắt gõ; không tránh được thì cho **chọn từ vài lựa chọn** (lịch sử tìm kiếm, gợi ý) | [CHUẨN] | `[ZALO]` Design Guidelines ("Giảm thiểu đầu vào của người dùng") |
| Không bắt người dùng nhập lại những gì đã nhập; đảm bảo không mất những gì họ đã làm | [CHUẨN] | `[ZALO]` principles |
| Dùng/mô phỏng kích thước control chuẩn của thư viện Zalo (đã tính vùng chạm cho nhiều màn hình) | [CHUẨN] | `[ZALO]` Design Guidelines |
| Input disabled: ẩn clear icon, helper text, nhãn required; lỗi hiển thị bằng `status="error"` + `errorText` | [CHUẨN] | `[ZALO]` spec Input, props Input |
| Ngày → `DatePicker`; nhiều cột → `Picker`; danh sách → `Select`; OTP → `Input.OTP` | [KHUYÊN] | `[ZALO]` docs Calendar ("Nếu cần chọn ngày, vui lòng sử dụng DatePicker") |
| Đặt `inputMode`/`autoComplete` đúng (số điện thoại, số) vì `Input type` chỉ có `text | password | number` | [KHUYÊN] | `[ZALO]` `input/index.d.ts` |

## E. Chữ, màu, nhất quán

| Luật | Mức | Nguồn |
|---|---|---|
| Font nhất quán với font hệ thống; cỡ phổ biến 20/18/16/15/14/12/10 pt | [CHUẨN] | `[ZALO]` Design Guidelines, foundation/Typography |
| Màu chữ: chính đậm (NL300), phụ/ghi chú/thời gian nhạt (NL700), đoạn mô tả dài (NL500); link xanh dương, thành công xanh lá, cảnh báo cam, lỗi đỏ | [CHUẨN] | `[ZALO]` Design Guidelines (hex: `tokens.md`) |
| Mỗi trang **một điểm tập trung** nổi bật; thông tin còn lại vừa phải, gọn | [CHUẨN] (gắn với A1) | `[ZALO]` Design Guidelines |
| Nhất quán giao diện + chức năng giữa các trang; dùng tối đa control/kiểu tương tác chuẩn của Zalo | [CHUẨN] | `[ZALO]` Design Guidelines, principles |
| Tránh thuật ngữ khó hiểu; chia nhỏ chuỗi thông tin; giảm số bước bắt buộc | [CHUẨN] | `[ZALO]` principles |
| Spacing bội số 4px; bo góc 4/8/12/16/9999 | [CHUẨN] | `[ZALO]` foundation/Spacing, CornerRadius |
| Logo Mini App: bo góc = 20% chiều rộng | [CHUẨN] | `[ZALO]` foundation/MiniAppLogo |
| Tiếng Việt có dấu; nút là động từ ngắn ("Đặt hàng", "Thử lại"); không viết hoa toàn bộ | [KHUYÊN] | — |

## F. Button

| Luật | Mức | Nguồn |
|---|---|---|
| Button Group: **chỉ 1 Primary**; đảm bảo tương phản mức quan trọng giữa các nút | [CHUẨN] | `[ZALO]` /zaui/form/Button |
| Ngang: Primary **bên phải**; dọc: Primary **trên cùng** | [CHUẨN] | `[ZALO]` /zaui/form/Button |
| Large khi nút nằm trên page; dock đáy màn hình → thêm divider; Small trong section/phần tử nhỏ | [CHUẨN] | `[ZALO]` /zaui/form/Button |
| Label Button cho xác nhận/quan trọng; Icon Button cho thao tác bổ trợ | [CHUẨN] | `[ZALO]` /zaui/form/Button |
| Có đủ trạng thái Pressed / Loading / Disabled; đang xử lý dùng `loading` (không chỉ `disabled`) | [CHUẨN] / [KHUYÊN] | `[ZALO]` /zaui/form/Button |
| Hành động phá huỷ: `type="danger"` + xác nhận bằng Danger Dialog | [CHUẨN] | `[ZALO]` /zaui/overlay/Modal |

## G. Modal, Sheet, popup

| Luật | Mức | Nguồn |
|---|---|---|
| Tối đa **2 modal chồng nhau** | [CHUẨN] | `[ZALO]` /zaui/overlay/Modal |
| Chiều cao dialog tối đa **80% màn hình**; vượt → nội dung cuộn | [CHUẨN] | `[ZALO]` Modal |
| Information Dialog: 1 primary (xanh hoặc đỏ) + tối đa 2 secondary; ngang, chữ dài → dọc; chạm ngoài để đóng mặc định **bật** | [CHUẨN] | `[ZALO]` Modal |
| Loại: Confirmation (Normal; Danger cho Xoá/Thoát/Thu hồi/Đăng xuất…), Text Input dialog | [CHUẨN] | `[ZALO]` Modal |
| Promotion Popup (quảng bá/onboarding): chỉ dùng **đúng ngữ cảnh** vì gián đoạn rất lớn; 1 primary + tối đa 1 secondary; description tối đa 3 dòng; chạm ngoài để đóng mặc định **tắt** (`maskClosable={false}`) | [CHUẨN] | `[ZALO]` Modal |
| Bàn phím trong dialog: modal cách bàn phím 16px; không đủ chỗ → nội dung cuộn, input cách bàn phím 32px; chạm ngoài input hoặc đóng dialog thì đóng bàn phím; cuộn không đóng bàn phím | [CHUẨN] | `[ZALO]` Modal |
| Sheet 3 mức: Initial (bắt buộc; mặc định 50% màn hình, hoặc hug content — khi đó không expand/collapse; chưa tới giới hạn thì không cuộn bên trong), Expanded (tuỳ chọn; tối đa = màn hình − status bar), Collapsed (tuỳ chọn; mặc định 20%) | [CHUẨN] | `[ZALO]` /zaui/overlay/Sheet |
| Spec Sheet: padding top 10px, trái/phải/dưới 16px; handle→header 8px; header→content 16px; content đã có padding thì padding sheet = 0; radius 16px | [CHUẨN] | `[ZALO]` Sheet |
| Supplementary sheet: vẫn tương tác được nội dung chính, không bị dismiss khi đó; **không mở từ một bottom sheet khác** | [CHUẨN] | `[ZALO]` Sheet |
| Modal bottom sheet: luôn dismiss khi tương tác nội dung chính; không bao giờ collapse | [CHUẨN] | `[ZALO]` Sheet (docs đặt nhầm tiêu đề "Supplementary" cho mục này) |
| List bottom sheet (thay native action sheet): hug content, không expand/collapse, padding bottom 32px | [CHUẨN] | `[ZALO]` Sheet |
| Không dùng `alert()`/`confirm()`/`prompt()` | [KHUYÊN] | — |

## H. Trạng thái hệ thống: loading, kết quả, lỗi, rỗng, offline

Design Guidelines `[ZALO]`: *"Giảm thiểu thời gian chờ tải trang… bằng các phản hồi về trạng thái xử lý. Bạn cũng cần cho người dùng biết nếu rơi vào trường hợp không tải được hoặc mất kết nối."*

| Cơ chế | Docs mô tả | Khi dùng | Hiện thực |
|---|---|---|---|
| Tải ban đầu (splash) | logo + tên thương hiệu + trạng thái tải; "mặc định và không thể thay đổi hoặc ẩn đi" | tự động | xem mục J |
| Tải dạng quá trình | "thanh tải trang nhỏ phía dưới action bar" | tải nội dung không chặn thao tác | `Progress` mảnh dưới header `[KHUYÊN]` |
| Tải dạng modal | "nằm ở lớp trên cùng… nên cân nhắc khi sử dụng để tránh… khó chịu" | chỉ khi bắt buộc chặn thao tác (thanh toán) | overlay + `Spinner`; dùng ít |
| Kết quả – modal | thông báo thông tin/quá trình quan trọng đã hoàn thành, **tự tắt sau 1,5 giây** | thành công quan trọng | `Modal` tự đóng bằng `setTimeout(…, 1500)` |
| Kết quả – popup | cần người dùng quyết định hướng tiếp theo | rẽ nhánh | `Modal` có actions |
| Kết quả – trang | điểm cuối của tính năng/luồng; **hướng dẫn nên làm gì tiếp** | kết thúc đặt hàng, đăng ký | trang riêng + CTA tiếp theo |
| Thông báo lỗi | "thông báo rõ ràng bằng cơ chế thông báo lỗi dạng modal… lớp trên cùng" | lỗi chặn luồng | `Modal` lỗi + "Thử lại" |

Mức: tất cả **[CHUẨN]**; riêng "có loading khi > 300 ms" là **[DUYỆT]** (A4).

Bổ sung **[KHUYÊN]**:
- Lỗi nhẹ, không chặn: `openSnackbar({ type: "error" })`; mất/có mạng: `type: "wifi-disconnected"` / `"wifi-connected"` (có sẵn trong ZaUI `[ZALO]`).
- Empty state: minh hoạ/icon + 1 câu giải thích + 1 hành động tiếp theo; không để trang trắng.
- Error state: nói chuyện gì xảy ra + cách khắc phục; không hiện mã lỗi kỹ thuật thô; có nút thử lại.
- Danh sách: skeleton (hoặc `Spinner`) thay vì modal chặn — prop `List loading` chỉ thêm class, không hiển thị gì `[ZALO]` (mã nguồn `List`).

## I. Xin quyền (permission UX)

`[ZALO]` `/docs/MA/intro/request-permission`:
- 4 nhóm quyền: **User Device** (location, camera…), **User Information** (số điện thoại…; có hiệu lực trong một khoảng thời gian, hết hạn bị thu hồi; Mini App có tính năng để user ghi nhớ lựa chọn), **Zalo Permission** (scan QR, hiển thị QR OA…), **Mini App Permission** (đổi màu navigation bar, đóng/mở Mini App…).
- Quyền cần Zalo cho phép: tạo yêu cầu ở Mini App Center → "Quyền Mini App", mô tả **lý do + hình ảnh**, (tuỳ chọn) nội dung mô tả hiển thị cho người dùng; được xét khi duyệt phiên bản **[DUYỆT]**.
- Quyền từ người dùng: **xin đúng ngữ cảnh sử dụng**; khi mới vào Mini App **chỉ xin quyền thực sự cần thiết cho tính năng lõi** **[CHUẨN]**. Chính sách: "Chỉ yêu cầu các quyền cần thiết cho tính năng, không thu thập dữ liệu vượt phạm vi công bố" **[DUYỆT]**.

**[KHUYÊN]** hiện thực:
1. Không gọi API xin quyền trong `useEffect` của màn đầu; gọi khi user bấm vào tính năng cần quyền.
2. Trước khi gọi, hiển thị giải thích ngắn (Sheet/Modal): cần gì, để làm gì, có thể bỏ qua.
3. Bị từ chối → vẫn cho dùng phần còn lại (nhập tay/chọn thủ công) + gợi ý mở cài đặt (`openPermissionSetting`, xem `/docs/MA/api/permission/openPermissionSetting`).

## J. Splash / tải ban đầu

- Màn splash (trạng thái tải, logo, tên thương hiệu) là **mặc định, không thể thay đổi hoặc ẩn** **[CHUẨN]** `[ZALO]` Design Guidelines → logo Mini App phải đúng chuẩn (bo 20% chiều rộng).
- `app-config.json` → `"selfControlLoading": true` (API ≥ 2.17.0): splash **không tự tắt**, nhà phát triển gọi `closeLoading` (`/docs/MA/api/user-interface/interative/closeLoading`) khi sẵn sàng `[ZALO]` `/docs/MA/devtools/app-config`. Nhớ gọi `closeLoading` cả trong nhánh lỗi, nếu không app treo ở splash (vi phạm "không treo" **[DUYỆT]**) `[KHUYÊN]`.
- Không tự làm splash thứ hai sau splash hệ thống; tải dữ liệu tiếp bằng skeleton trong trang `[KHUYÊN]`.

## K. Nguyên tắc ZaUI (`/docs/MA/zaui/principles`) — **[CHUẨN]**

1. **Người dùng kiểm soát**: cho phép hoàn tác; điều hướng dễ; phản hồi cho mọi hành động; hiển thị trạng thái hệ thống.
2. **Thoải mái khi tương tác**: bỏ yếu tố vô ích; không bắt nhập lại; tránh thuật ngữ khó; áp dụng luật Fitts cho phần tử tương tác; ẩn dụ đời thực; báo lỗi hiệu quả; không làm mất công sức của người dùng.
3. **Giảm suy nghĩ thừa**: phân tách chuỗi thông tin; giảm số hành động bắt buộc.
4. **Nhất quán**: giao diện, chức năng, phù hợp mong đợi.

---

## L. Checklist review UI (copy vào PR)

**[DUYỆT] — phải đạt trước khi gửi duyệt**
- [ ] Mỗi màn hình ≤ 1 hành động chính (1 Primary).
- [ ] Mọi phần tử chạm được ≥ 44×44 pt.
- [ ] Bottom navigation ≤ 4 tab.
- [ ] Mọi thao tác/tải > 300 ms có phản hồi loading.
- [ ] Không có phần tử thao tác dưới/che khu vực menu Zalo góc trên phải (đã thử trên máy thật).
- [ ] Không có link điều hướng ra ngoài.
- [ ] Chỉ xin quyền cần thiết; quyền cần Zalo cấp đã khai báo ở Mini App Center.
- [ ] Không crash/treo (kể cả khi API lỗi, mất mạng, từ chối quyền; `closeLoading` luôn được gọi nếu `selfControlLoading`).

**[CHUẨN] — reviewer có thể nêu**
- [ ] Chỉ một loại header (native **hoặc** tự dựng); không có thanh điều hướng thứ hai dưới header; back chỉ ở trang thứ cấp; không nút "home" ở vùng trái.
- [ ] Tiêu đề header ngắn, không bị cắt; title/icon trắng hoặc đen, đủ tương phản.
- [ ] Bottom nav: icon + label, mở tab đầu khi khởi động, giữ vị trí khi quay lại tab.
- [ ] Button Group: 1 Primary, ngang → phải, dọc → trên.
- [ ] Modal ≤ 2 lớp, cao ≤ 80%; action đúng số lượng; Promotion Popup đúng ngữ cảnh, không đóng khi chạm ngoài.
- [ ] Sheet đúng loại; không mở sheet từ sheet.
- [ ] Có trạng thái loading / kết quả / lỗi (modal) / mất kết nối; trang kết quả có bước tiếp theo.
- [ ] Giảm nhập liệu (API, chọn từ danh sách, gợi ý).
- [ ] Font hệ thống, cỡ trong thang; màu theo vai trò; spacing bội số 4; bo góc theo token.

**[KHUYÊN]**
- [ ] Safe area đã xử lý khi ẩn action bar/status bar (`--zaui-safe-area-inset-*`).
- [ ] Light + dark đều đọc được.
- [ ] Empty state có hành động tiếp theo; error state có "Thử lại", không lộ mã lỗi kỹ thuật.
- [ ] Đã thử bàn phím trên iOS và Android (input không bị che).
- [ ] Tiếng Việt có dấu, nút là động từ.
