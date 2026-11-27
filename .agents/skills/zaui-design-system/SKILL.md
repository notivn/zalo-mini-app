---
name: zaui-design-system
description: Thư viện UI ZaUI (zmp-ui) và chuẩn thiết kế chính thức cho Zalo Mini App — khung App/SnackbarProvider/ZMPRouter/AnimationRoutes, props đã kiểm chứng của mọi component (Button, Input, Select, Picker, DatePicker, Modal, Sheet, BottomNavigation, Header, Page, Tabs, List...), hook useNavigate/useSnackbar/useTheme, design token (màu, chữ, spacing, bo góc, shadow, z-index, safe area, dark mode, Tailwind với zaui-tokens) và tiêu chí kiểm duyệt UI của Zalo. Dùng khi dựng/sửa màn hình, chọn component, đặt màu/khoảng cách, làm modal/sheet/form/loading/empty/error, hoặc tự review UI trước khi gửi duyệt. Trigger - zmp-ui, ZaUI, zaui-tokens, giao diện, màn hình, thiết kế, design guidelines, kiểm duyệt UI, safe area, dark mode, bottom navigation, header, tap target, UI, UX, component, screen, layout, theme, Tailwind.
---

# ZaUI (`zmp-ui`) — Design System cho Zalo Mini App

Phiên bản kiểm chứng: `zmp-ui@1.11.15-2` (tag `latest`), `zaui-tokens@0.1.8`, docs cập nhật 9/11/2026. Kiểm chứng: 2026-11-27.
Nhãn nguồn: `[ZALO]` = docs chính thức hoặc file `.d.ts`/`zaui.css` trong package chính thức · `[KHUYẾN NGHỊ]` = suy luận/best practice · `[CHƯA XÁC MINH]` = cần kiểm tra thêm.

## Khi nào dùng skill này

- Dựng bất kỳ màn hình/component nào của Mini App (React 18 + `zmp-ui`).
- Chọn giữa Modal / Sheet / Snackbar / trang kết quả; làm loading, empty, error.
- Đặt màu, cỡ chữ, khoảng cách, bo góc, safe area, dark mode, cấu hình Tailwind.
- Tự review UI theo **tiêu chí kiểm duyệt UI** của Zalo trước khi gửi duyệt.

Thứ tự ưu tiên khi dựng UI `[KHUYẾN NGHỊ]`: (1) có component ZaUI → dùng; (2) thiếu → mở rộng bằng `className`/`style`, giữ token; (3) không có → tự dựng nhưng dùng token ZaUI. Docs Zalo khuyên dùng ZaUI thay cho `mui/material` để tránh lỗi tương thích ES2015 `[ZALO]` (`/docs/MA/intro/getting-started/frequently-solved-issues`).

## Setup

```bash
npm install zmp-ui        # kéo theo react-router-dom (^6.18 || ^7.18)
npm install zaui-tokens   # tuỳ chọn: token màu cho CSS/JS/Tailwind
```

Thứ tự import CSS ở **đầu** `src/app.ts` (đoạn trích — giữ nguyên phần `createRoot(...)` bên dưới của template, thiếu nó app trắng màn hình):

```ts
// (excerpt) top of src/app.ts — CSS order: ZaUI → Tailwind → your own CSS
import "zmp-ui/zaui.css";            // [ZALO] /docs/MA/zaui/installation
// or per component: import "zmp-ui/button/styles/button.css";
import "@/css/tailwind.scss";
import "@/css/app.scss";
```

## Khung ứng dụng chuẩn

```tsx
// src/components/layout.tsx — template Zalo-MiniApp/zmp-blank-templates, with the SDK call moved behind the wrapper (AGENTS.md rule 13)
import { App, SnackbarProvider, ZMPRouter, AnimationRoutes, Route } from "zmp-ui";
import { getZaloTheme } from "@/services/zmp/system"; // skill zmp-scaffold §3
import HomePage from "@/pages/index";
import DetailPage from "@/pages/detail";

export default function Layout() {
  return (
    <App theme={getZaloTheme()}>
      <SnackbarProvider>
        <ZMPRouter>
          <AnimationRoutes>
            <Route path="/" element={<HomePage />} />
            <Route path="/detail/:id" element={<DetailPage />} />
          </AnimationRoutes>
        </ZMPRouter>
      </SnackbarProvider>
    </App>
  );
}
```

- Thứ tự `App > SnackbarProvider > ZMPRouter > AnimationRoutes > Route` `[ZALO]` (ví dụ trong mã nguồn `SnackbarProvider`, template chính thức).
- `Route`, `useLocation`, `useParams`, `useSearchParams`, `useRouteError` được re-export từ `zmp-ui` `[ZALO]` (`index.d.ts`).
- `ZMPRouter` bọc `BrowserRouter` (hoặc `MemoryRouter` nếu `memoryRouter`), tự đặt `basename = "/zapps/" + window.APP_ID` khi build production / env `TESTING`, `TESTING_LOCAL`, `DEVELOPMENT`; ngoài ra dùng `window.BASE_PATH || ""` `[ZALO]` (mã nguồn `ZMPRouter`; docs `/docs/MA/zaui/layout/ZMPRouter`). Dùng `BrowserRouter` trực tiếp thì phải tự đặt `basename` đúng.
- Mỗi màn hình bọc trong `<Page>`; `Header`, `Page` (khi restore scroll), `useNavigate`, `BottomNavigation.Item linkTo` đều cần nằm **trong** `ZMPRouter` `[ZALO]` (mã nguồn).

## Pitfall hàng đầu (đã kiểm chứng trên 1.11.15-2)

1. **`Sheet.Actions`, không phải `Sheet.Action`**: docs ghi `const { Action } = Sheet;` nhưng package chỉ gán `Sheet.Actions = ActionSheet` → `Sheet.Action` là `undefined` `[ZALO]` (`sheet/index.d.ts`, `esm/components/sheet/index.js`). Ta theo package.
2. **`Select.OtpGroup`** (lỗi chính tả trong thư viện) — không có `Select.OptGroup` `[ZALO]` (`select/index.d.ts`). Select dùng `maskCloseable` (có chữ "e"), còn Modal/Sheet/Picker/DatePicker dùng `maskClosable`.
3. **Overlay là controlled**: `Modal`, `Sheet`, `Sheet.Actions`, `ImageViewer` cần `visible` + `onClose={() => setVisible(false)}`; thiếu `onClose` cập nhật state thì không đóng được `[ZALO]`.
4. **`Header` component là `position: fixed`**, cao `44px + var(--zaui-safe-area-inset-top)`, `z-index: 999`; `Page` **không** tự chừa chỗ → phải tự `padding-top` cho nội dung `[ZALO]` (`zaui.css`). Back mặc định gọi `navigate(-1)`; truyền `onBackClick` sẽ thay hoàn toàn hành vi mặc định.
5. **Safe area**: biến thực tế trong `zaui.css` 1.11.15-2 là `--zaui-safe-area-inset-top|bottom|left|right` (mặc định `env(safe-area-inset-*, 0px)`; `configAppView` của `zmp-sdk` ghi đè `--zaui-safe-area-inset-top` trên Android) `[ZALO]`. Tên `--zaui-safe-area-top/bottom` chỉ còn ở trang lưu trữ v1.10.0 `[CHƯA XÁC MINH]` còn được inject hay không. Viết: `padding-top: var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px))`.
6. **`App theme` chỉ là giá trị khởi tạo** (đổi prop sau mount không có tác dụng); đổi theme lúc chạy bằng `const [theme, setTheme] = useTheme(); setTheme({ mode: "dark" })`. `App` gắn `zaui-theme="dark|light"` lên `<body>` `[ZALO]` (mã nguồn `App`).
7. **BottomNavigation**: tối đa **4 tab** (tiêu chí kiểm duyệt; trang component ghi 4–6 — theo 4). Active key = React `key` của `Item`, mặc định là item đầu; **không tự đồng bộ với URL** → khi dùng `linkTo`, tính `activeKey` từ `useLocation()` `[ZALO]`.
8. **`Stack`/`Cluster`/`Grid`/`Center`/`ZBox` mặc định dùng `var(--s1)`, `var(--measure)`, `var(--border-thin)` nhưng `zaui.css` không định nghĩa các biến này** → khoảng cách mặc định thực tế bằng 0. Luôn truyền giá trị cụ thể (`space="16px"`) hoặc tự khai báo `:root { --s1: 16px; }` `[ZALO]` (đã grep `zaui.css`, mã nguồn `Stack`).
9. **Tailwind + `zaui-tokens`**: `extend.colors = config.colors` sẽ đè `blue-50`, `blue-100`, `gray-100`... mặc định của Tailwind bằng giá trị ZaUI (ví dụ `blue-100` thành `#001029` gần đen) → đặt namespace riêng (`colors: { zaui: config.colors }`) `[KHUYẾN NGHỊ]`. Dark mode Tailwind: `darkMode: ["selector", '[zaui-theme="dark"]']` `[ZALO]` (template chính thức).
10. **Màu primary của component (`#006AF5`, biến `--zaui-light-color-primary`) khác token `blue-55 = #0068FF`** của `zaui-tokens`; `--colors-blue-primary` lại là `#005AE0` (bậc 60) `[ZALO]` (`zaui.css`, `zaui-tokens/variables.css`). Chọn một nguồn cho màu thương hiệu và dùng nhất quán.
11. **Không dùng `alert/confirm/prompt`** — dùng `Modal`/`useSnackbar`/`showToast` `[KHUYẾN NGHỊ]` (phá trải nghiệm nhất quán; Design Guidelines yêu cầu phản hồi bằng modal/popup).
12. **Hai loại header**: header native (do Zalo vẽ, cấu hình `app-config.json` / `configAppView`) hoặc `Header` component; template chính thức đặt `"actionBarHidden": true, "statusBar": "transparent"` và tự dựng header — khi đó **bắt buộc** xử lý safe area `[ZALO]` (`/docs/MA/zaui/layout/Header`, `/docs/MA/devtools/app-config`).
13. **Mặc định khi chạy ≠ `.d.ts`/docs ở vài prop**: `Button` không truyền `size` → cao 48px (không phải `medium` 40px); `Picker` `mask`/`maskClosable` thực tế `true`; `Modal` `actionsDivider` thực tế `true`; `List loading` không hiển thị gì. Kiểu của `useSnackbar`/`useTheme`/`status` (Input, Select) là `any` → `tsc` không bắt giá trị sai `[ZALO]` (mã nguồn `esm/`, xem `components.md`).

## Luật UI bị kiểm duyệt (trích nguyên văn chính sách)

`[ZALO]` `/docs/MA/intro/censorship-overview` — "Kiểm định thiết kế giao diện (UI)" theo Design Guidelines, tập trung:
- Mỗi màn hình có **tối đa 01 hành động chính**.
- Vùng thao tác (tap target) tối thiểu **44 × 44 pt**.
- Bottom navigation bar **tối đa 04 tab**.
- Có **phản hồi loading khi xử lý > 300 ms**.
- **Không đặt phần tử thao tác che khuất khu vực menu Zalo cố định** (góc trên bên phải).

Chi tiết + checklist: [references/design-guidelines.md](references/design-guidelines.md).

## Chọn nhanh component

| Tình huống | Dùng | Tránh |
|---|---|---|
| Xác nhận hành động phá huỷ | `Modal` + action `danger: true` | `confirm()` |
| Danh sách hành động ngắn | `Sheet.Actions` | `Select` |
| Chọn 1/nhiều giá trị từ danh sách dài, có nhóm | `Select` (+ `Select.OtpGroup`) | `Sheet` tự dựng |
| Chọn ngày | `DatePicker` | `Calendar`, `<input type="date">` |
| Chọn nhiều cột (giờ:phút, tỉnh/huyện) | `Picker` | nhiều `Select` cạnh nhau |
| Thông báo ngắn, không chặn | `useSnackbar().openSnackbar` / `showToast` (zmp-sdk) | `Modal` |
| Nội dung phụ, vẫn giữ màn hình chính | `Sheet` | điều hướng sang trang mới |
| Loading một khối | `Spinner`/skeleton tự dựng (prop `List loading` **không** vẽ gì) | modal loading toàn màn hình |
| OTP / tìm kiếm / mật khẩu / nhiều dòng | `Input.OTP` / `Input.Search` / `Input.Password` / `Input.TextArea` | ô `<input>` tự ghép |

## Tra cứu

| File | Nội dung |
|---|---|
| [references/components.md](references/components.md) | Tất cả export của `zmp-ui` 1.11.15-2: mục đích, props chính (đối chiếu `.d.ts`), ví dụ tối thiểu, gotcha; hooks `useNavigate`/`useSnackbar`/`useTheme` |
| [references/tokens.md](references/tokens.md) | Bảng màu 11 hue × 15 bậc, biến CSS runtime của `zaui.css`, typography thực tế của `Text`, spacing, bo góc, shadow, z-index, safe area, dark mode, Tailwind + `zaui-tokens`, danh mục 181 icon `zi-*` |
| [references/design-guidelines.md](references/design-guidelines.md) | Design Guidelines + specs component chưng cất thành luật kiểm tra được, phân biệt **bắt buộc khi duyệt** vs **khuyên**; loading/empty/error, permission UX, splash, checklist review |

## Checklist nhanh trước khi coi màn hình là xong

- [ ] ≤ 1 nút/hành động Primary; Button Group ngang → Primary bên phải, dọc → Primary trên cùng.
- [ ] Tap target ≥ 44×44 pt; không có gì chạm được dưới menu Zalo góc trên phải.
- [ ] Bottom nav ≤ 4 tab, tab đầu là màn hình mặc định.
- [ ] Có phản hồi khi xử lý > 300 ms (`Button loading`, `Spinner`, skeleton); có empty, error (kèm thử lại), mất kết nối.
- [ ] Header tự dựng / status bar transparent → đã dùng `--zaui-safe-area-inset-*`; nội dung không bị `Header` fixed che.
- [ ] Màu, cỡ chữ, khoảng cách lấy từ token; spacing bội số 4px; bo góc 4/8/12/16/9999.
- [ ] Đã xem cả light và dark (`zaui-theme`), trên máy thật trong app Zalo (iOS + Android) để kiểm vùng menu Zalo, safe area, bàn phím `[KHUYẾN NGHỊ]`.
