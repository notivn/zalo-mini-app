---
paths:
  - "src/**/*.{tsx,jsx}"
  - "src/**/*.{css,scss}"
---

# Luật khi viết UI (React + ZaUI)

Tra cứu: `.agents/skills/zaui-design-system/` — `references/components.md` (props đã đối chiếu `zmp-ui@1.11.15-2`), `references/tokens.md`, `references/design-guidelines.md`.

## Khung ứng dụng

```tsx
import { App, SnackbarProvider, ZMPRouter, AnimationRoutes, Route } from "zmp-ui";

<App>
  <SnackbarProvider>
    <ZMPRouter>
      <AnimationRoutes>
        <Route path="/" element={<HomePage />} />
      </AnimationRoutes>
    </ZMPRouter>
  </SnackbarProvider>
</App>
```

- `ZMPRouter` tự đặt basename `/zapps/<APP_ID>` khi chạy trên Zalo. Tự dùng router khác → phải tự đặt basename đó. `[ZALO convert-web-app-to-mini-app]`
- Điều hướng bằng `useNavigate` **của `zmp-ui`**. `[ZALO zaui/layout/ZMPRouter]`
- Prop `theme` của `App` chỉ đọc lúc mount; đổi theme lúc chạy dùng `useTheme`.
- CSS: `import "zmp-ui/zaui.css"` **trước** Tailwind và CSS của bạn.

## Bẫy tên component (theo package, không theo trang docs)

- `Sheet.Actions` (không phải `Sheet.Action` — là `undefined`) · `Select.OtpGroup` (lỗi chính tả có sẵn trong thư viện).
- Overlay (`Modal`, `Sheet`, `Sheet.Actions`, `ImageViewer`) là controlled: phải cập nhật `visible` trong `onClose`.
- `Header` là `position: fixed`, cao `44px + safe-area-top`; `Page` **không** tự chừa chỗ → tự thêm padding-top cho nội dung.
- `BottomNavigation` dùng React `key` của mỗi Item làm active key, không tự đồng bộ với URL.

## Ràng buộc thiết kế — tiêu chí duyệt `[ZALO intro/censorship-overview, zalo-mini-program-design-guidelines]`

- Vùng chạm tối thiểu **44×44pt**. Mỗi màn hình tối đa **một** hành động chính.
- Bottom navigation **tối đa 4 tab**.
- Không đặt nút/thông tin dưới **menu cố định góc trên bên phải** của Zalo.
- Xử lý > 300ms phải có trạng thái loading.

Chuẩn thiết kế (Design Guidelines / spec component — không nằm trong 5 tiêu chí của censorship-overview, nhưng reviewer có thể nêu):

- Chỉ một loại header (native hoặc tự dựng); không thêm thanh điều hướng thứ hai dưới header; nút back chỉ ở trang cấp 2. `[ZALO zaui/foundation/header]`
- Modal chồng tối đa **2 lớp**, cao tối đa **80%** màn hình, 1 hành động chính + tối đa 2 phụ. Hành động phá hủy dùng dialog Danger. `[ZALO zaui/overlay/Modal]`
- Splash mặc định không đổi được; bật `selfControlLoading` thì **bắt buộc** gọi `closeLoading()`. `[ZALO devtools/app-config]`
- Loading: `Button loading`, `Spinner` hoặc skeleton tự dựng — prop `loading` của `List` không hiển thị gì.

## Safe area

Khi ẩn action bar / status bar trong suốt / ẩn safe area iOS:

```css
.page-content {
  padding-top: var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px));
  padding-bottom: var(--zaui-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
}
```

Tên đúng là `--zaui-safe-area-inset-*` (tên cũ `--zaui-safe-area-top/bottom` chỉ còn ở docs lưu trữ v1.10.0). Component `Header`, `BottomNavigation`, `Sheet` đã tự xử lý safe area — đừng cộng thêm.

## Trạng thái bắt buộc cho màn hình có dữ liệu

loading (skeleton cho nội dung cục bộ) · empty (kèm gợi ý hành động) · error (thông điệp + "Thử lại") · offline. Offline lấy từ `navigator.onLine` + sự kiện `online/offline` hoặc lỗi mạng ở tầng API — `onNetworkStatusChange`/`getNetworkType` dính tới quyền cần Zalo duyệt, xem `permissions.md`.

## Component — chọn đúng

| Nhu cầu | Dùng | Tránh |
|---|---|---|
| Nút | `Button` | `<button>` trần |
| Nhập liệu | `Input`, `Input.TextArea`, `Input.Search`, `Input.Password`, `Input.OTP` | `<input>` trần |
| Chọn | `Select`, `Picker`, `Radio.Group`, `Checkbox.Group`, `Switch` | `<select>` |
| Ngày | `DatePicker` | `<input type="date">` |
| Hộp thoại / panel dưới | `Modal` / `Sheet`, `Sheet.Actions` | overlay tự dựng, `alert/confirm` |
| Thông báo ngắn | `useSnackbar()` | `alert()` |
| Danh sách | `List`, `List.Item` | |

## Ảnh, màu, chữ

- Ảnh cục bộ phải `import img from "@/static/x.png"` rồi `src={img}`; đường dẫn chuỗi sẽ không hiển thị trên Zalo. `[ZALO]`
- Chỉ dùng token: spacing bội số 4px, bo góc 4/8/12/16/9999, cỡ chữ theo thang `Text`, màu từ `zaui-tokens` (đặt dưới namespace riêng trong Tailwind để không ghi đè màu mặc định).
- Tiếng Việt có dấu, viết hoa kiểu câu; nút là động từ ngắn; lỗi nói rõ chuyện gì xảy ra + nên làm gì, không lộ mã lỗi kỹ thuật.
- Component không import `zmp-sdk` và không gọi `fetch` trực tiếp — qua `src/services/`. `[DỰ ÁN]`
