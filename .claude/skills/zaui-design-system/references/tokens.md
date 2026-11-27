# ZaUI — Design token, theme, safe area, Tailwind

**Mục đích:** giá trị token chính xác (màu, chữ, khoảng cách, bo góc, shadow, z-index, safe area, icon) và cách dùng trong CSS/Tailwind/dark mode.
**Nguồn:** `/docs/MA/zaui/foundation/Colors`, `…/Typography`, `…/Spacing`, `…/CornerRadius`, `…/Shadow`, `…/LevelSpecification`, `…/MiniAppLogo`, `…/Icons`, `/docs/MA/zaui/display/Text`, `/docs/MA/zaui/1.10.0/SafeAreas` (trang lưu trữ), `/docs/MA/devtools/app-config`, `/docs/MA/api/user-interface/view/configAppView`, `/docs/MA/intro/zalo-mini-program-design-guidelines` (cập nhật 9/11/2026); package `zaui-tokens@0.1.8` (`variables.css`, `tailwind.config.json`, `types/`); `zmp-ui@1.11.15-2` (`zaui.css`, mã nguồn `App`); `zmp-sdk@2.54.0` (mã nguồn `configAppView`); template `Zalo-MiniApp/zmp-blank-templates`.
**Kiểm chứng:** 2026-11-27.

## 0. Ba lớp token — đừng nhầm

| Lớp | Ở đâu | Dùng cho |
|---|---|---|
| Foundation (docs) | `/docs/MA/zaui/foundation/*` | Quy ước thiết kế: bảng màu, thang chữ, spacing U, bo góc, level |
| `zaui-tokens` (npm, tách riêng) | `variables.css` (`--colors-*`, `--spacing-*`…), `tailwind.config.json`, JS `colors` | Màu thương hiệu/bảng màu cho code của bạn |
| Biến runtime của component | `zmp-ui/zaui.css` (`--zaui-light-*`, `--zaui-dark-*`, `--zaui-safe-area-inset-*`) | Màu thực tế các component ZaUI đang vẽ, safe area |

⚠️ Hai lớp sau **không đồng bộ**: component dùng primary `#006AF5`, `zaui-tokens` có `blue-55 = #0068FF` `[ZALO]` (`zaui.css`, `variables.css`). Chọn **một** màu thương hiệu và dùng nhất quán `[KHUYẾN NGHỊ]`.

---

## 1. Màu — `zaui-tokens` (khớp 100% với docs Colors, 165/165 giá trị)

`[ZALO]` `/docs/MA/zaui/foundation/Colors`. Bậc 10 sáng nhất → 100 tối nhất. Docs gọi là "10 màu cơ bản" + bảng trung tính `gray`.

| Bậc | blue | gray | red | green | orange | yellow | skyblue | steelblue | teal | pink | purple |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | `#F0F7FF` | `#F7F7F8` | `#FFF0F0` | `#ECF9F0` | `#FFF6F0` | `#FFFBF0` | `#F0FBFF` | `#F1F4F8` | `#F1FEFD` | `#FEF0FB` | `#F6F3FC` |
| 15 | `#DBEBFF` | `#EBEDEF` | `#FFDBDB` | `#E0F5E7` | `#FFEADB` | `#FFF7DB` | `#DBF6FF` | `#E2E9F1` | `#DDFDFB` | `#FDDDF7` | `#EAE2F8` |
| 20 | `#C7E0FF` | `#E0E3E5` | `#FFC7C7` | `#D1F0DB` | `#FFDDC7` | `#FFF2C7` | `#C7F1FF` | `#D9E2ED` | `#CAFCF9` | `#FCCAF2` | `#DDD2F4` |
| 25 | `#ADD1FF` | `#D3D6DA` | `#FFADAD` | `#BEE9CC` | `#FFCEAD` | `#FFECAD` | `#ADEBFF` | `#C7D5E5` | `#B1FBF7` | `#FBB1EC` | `#CEBEEF` |
| 30 | `#8FBFFF` | `#C2C7CB` | `#FF8F8F` | `#A3E0B8` | `#FFBC8F` | `#FFE58F` | `#8FE3FF` | `#B2C5DC` | `#94FAF5` | `#F994E5` | `#BCA5E9` |
| 40 | `#5CA0FF` | `#A9ADB2` | `#FF5C5C` | `#7DD49A` | `#FF9D5C` | `#FFD95C` | `#5CD6FF` | `#8EABCD` | `#62F8F1` | `#F764D9` | `#9D7CDE` |
| 50 | `#297EFF` | `#909498` | `#FF3333` | `#57C77C` | `#FF7E29` | `#FFCD29` | `#29C9FF` | `#6991BF` | `#31F6ED` | `#F434CE` | `#7E54D4` |
| 55 | `#0068FF` | `#808285` | `#F50000` | `#3EBB6C` | `#FF6905` | `#FAC000` | `#00BCFA` | `#507FB4` | `#08E7DC` | `#E90CBC` | `#6937CD` |
| 60 | `#005AE0` | `#6F7071` | `#DB0000` | `#32A458` | `#E05A00` | `#E0A000` | `#00A8E0` | `#426D9E` | `#07D5CA` | `#D50BAD` | `#5A2DB4` |
| 70 | `#0045AD` | `#575757` | `#AD0000` | `#258344` | `#AD4500` | `#AD8500` | `#0082AD` | `#32547B` | `#04A9A1` | `#A50986` | `#452388` |
| 80 | `#00378A` | `#3D3D3D` | `#840000` | `#1B6935` | `#8A3700` | `#8A6A00` | `#00678A` | `#274362` | `#038C85` | `#830764` | `#371C6E` |
| 85 | `#002B6B` | `#2E2E2E` | `#6B0000` | `#135328` | `#6B2B00` | `#6B5200` | `#00506B` | `#1F344D` | `#026964` | `#660552` | `#281556` |
| 90 | `#002152` | `#212121` | `#520000` | `#0D3F1E` | `#522100` | `#523F00` | `#003D52` | `#17283B` | `#01514D` | `#4E043F` | `#211041` |
| 95 | `#00183D` | `#171717` | `#3D0000` | `#092F16` | `#3D1800` | `#3D2F00` | `#002E3D` | `#111E2C` | `#003D3A` | `#3A032F` | `#180C31` |
| 100 | `#001029` | `#0D0D0D` | `#290000` | `#051F0E` | `#291000` | `#291F00` | `#001F29` | `#0B141E` | `#002927` | `#27021F` | `#100821` |
| `primary` | `#005AE0` | `#6F7071` | `#DB0000` | `#32A458` | `#E05A00` | `#E0A000` | `#00A8E0` | `#426D9E` | `#07D5CA` | `#D50BAD` | `#5A2DB4` |
| `DEFAULT` | `#297EFF` | `#909498` | `#FF3333` | `#57C77C` | `#FF7E29` | `#FFCD29` | `#29C9FF` | `#6991BF` | `#31F6ED` | `#F434CE` | `#7E54D4` |

- Alias `primary` = **bậc 60**, `DEFAULT` = **bậc 50** ở mọi hue `[ZALO]` (`tailwind.config.json`). Vậy `var(--colors-blue-primary)` là `#005AE0`, **không phải** `#0068FF`.
- Tên biến CSS: `--colors-<hue>-<bậc>`, `--colors-<hue>-primary`, `--colors-<hue>-default` (chữ thường) `[ZALO]` (`variables.css`).
- JS: `import { colors } from "zaui-tokens"; colors.blue["55"]; colors.blue.primary; colors.blue.DEFAULT` `[ZALO]` (docs Colors, `types/tokens/colors.d.ts`). Package `"type": "module"`, bản `es/` cho bundler.

### Màu vai trò trong Design Guidelines (ký hiệu cũ)
`[ZALO]` `/docs/MA/intro/zalo-mini-program-design-guidelines`: NL300 = nội dung chính; NL700 = nội dung phụ/ghi chú/thời gian; NL500 = đoạn mô tả dài; BL300 = liên kết; GL300 = thành công; OL300 = cảnh báo; RL300 = lỗi. **Không có bảng ánh xạ NL/BL… sang hex** trong docs hay `zaui-tokens` `[CHƯA XÁC MINH]` — hiểu theo vai trò.

### Màu thực tế của component (`zaui.css`, light / dark) — dùng để màn tự dựng khớp với ZaUI
`[ZALO]` (`zmp-ui/zaui.css` 1.11.15-2)

| Vai trò | Biến | Light | Dark |
|---|---|---|---|
| Primary (nút, tab active) | `--zaui-light-color-primary` / `--zaui-dark-color-primary` | `#006AF5` | `#006AF5` |
| Chữ trên primary | `--zaui-*-color-on-primary` | `#FFFFFF` | `#FFFFFF` |
| Nền trang (`body`) | `--zaui-*-body-background-color` | `#E9EBED` | `#000000E6` |
| Chữ chính | `--zaui-*-text-color` | `#141415` | `#F4F5F6` |
| Chữ phụ / helper | `--zaui-*-input-helper-text-color` | `#767A7F` | `#8F9499` |
| Viền input | `--zaui-*-input-border-color` | `#B9BDC1` | `#767A7F` |
| Divider | `--zaui-*-list-item-divider-color` | `#E9EBED` | `#36383A` |
| Nền header / sheet / modal | `--zaui-*-header-background-color`, `…-sheet-container`, `…-modal-background` | `#FFFFFF` | `#141415` / `#252627` / `#252627` |
| Lỗi / danger | `--zaui-*-input-error-text-color` | `#DC1F18` | `#DC1F18` |
| Thành công | `--zaui-*-snackbar-success-color` | `#34B764` | `#34B764` |
| Cảnh báo | `--zaui-*-snackbar-warning-color` | `#E8BA02` | `#E8BA02` |
| Mask overlay | `--zaui-mask-overlay-color` | `#000000B3` | — |

- Đổi màu nút primary toàn app: ghi đè `--zaui-light-color-primary` (+ `--zaui-dark-color-primary`) trong `:root` sau khi import `zaui.css`. Chỉ biến của **Button primary** tham chiếu biến này; checkbox/radio/switch/tab/slider dùng hex `#006af5` riêng → phải ghi đè từng biến nếu muốn đồng bộ `[ZALO]` (grep `zaui.css`). Cách ghi đè không được docs mô tả → `[KHUYẾN NGHỊ]`, có thể đổi giữa các phiên bản.

---

## 2. Typography

`[ZALO]` `/docs/MA/zaui/foundation/Typography`: "Hiện tại, chưa có font chữ riêng cho Zalo" — dùng font sans-serif hệ thống: iOS SF Pro Text/Display, SF UI Text/Display; Android Roboto. `zaui.css` đặt `body { font: 400 15px/20px -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif }`.
Design Guidelines: font phải nhất quán với font hệ thống; cỡ phổ biến **20, 18, 16, 15, 14, 12, 10 (pt)** `[ZALO]`.

| Docs (style) | px / line-height / weight | Component tương ứng |
|---|---|---|
| Header Text xLarge | 22 / 26 / 500 | `<Text.Title size="xLarge">` |
| Header Text Normal | 18 / 24 / 500 | `<Text.Title size="normal">` (mặc định của `Text.Title`) |
| Header Text Small | 15 / 20 / 500 | `<Text.Title size="small">` |
| — (không có trong docs) | 20 / 26 / 500 | `<Text.Title size="large">` |
| — (tiêu đề mục) | 16 / 22 / 500 · 15 / 22 / 500 | `<Text.Header size="normal" \| "small">` |
| Body xLarge (M) | 18 / 24 / 400 (500) | `<Text size="xLarge" [bold]>` |
| Body Large (M) | 16 / 22 | `size="large"` |
| Body Normal (M) | 15 / 20 | `size="normal"` (mặc định) |
| Body Small (M) | 14 / 18 | `size="small"` |
| Body xSmall (M) | 13 / 18 | `size="xSmall"` |
| Body xxSmall (M) | 12 / 16 | `size="xxSmall"` |
| Body xxxSmall (M) | 11 / 16 | `size="xxxSmall"` |
| Body xxxxSmall (M) | 10 / 14 | `size="xxxxSmall"` |

Hậu tố "M" = weight 500 = prop `bold` `[ZALO]` (docs Text + `zaui.css`). Header Text dùng cho banner, popup, bottom sheet.

⚠️ Mâu thuẫn: `zaui-tokens` khai báo `--font-family-base: 'Be Vietnam Pro', sans-serif` và `--font-size-small/medium/large: 12/16/20px` — không khớp docs Typography. **Theo docs** (font hệ thống, thang `Text`) vì Design Guidelines yêu cầu font nhất quán với hệ thống; không import `--font-family-base` từ `zaui-tokens` `[KHUYẾN NGHỊ]`. Nhúng webfont còn tốn dung lượng gói `[KHUYẾN NGHỊ]`.

---

## 3. Spacing

`[ZALO]` `/docs/MA/zaui/foundation/Spacing`: bội số của 4.

| U | U2 | U3 | U4 | U5 | U6 | U7 | U8 | U9 | U10 |
|---|---|---|---|---|---|---|---|---|---|
| 4px | 8 | 12 | 16 | 20 | 24 | 28 | 32 | 36 | 40 |

- `Box`: `p`/`m`/`px`… nhận **level 0–10**, giá trị = level × 4px (`p={4}` → 16px) `[ZALO]`.
- `zaui-tokens` có `--spacing-x-small 12px`, `--spacing-small 14px`, `--spacing-medium/base 16px`, `--spacing-large 20px`, `--spacing-x-large 28px`, `--spacing-xx-large 40px` và `--size-1..6` = 12/14/16/20/28/40px — **14px không thuộc lưới 4px**; ưu tiên thang U của docs `[KHUYẾN NGHỊ]`.
- `Stack/Cluster/Grid/Center/ZBox` mặc định `var(--s1)` nhưng **không biến nào định nghĩa `--s1`** → truyền giá trị cụ thể (xem `components.md` §B) `[ZALO]`.
- Tham chiếu thực tế: Header padding ngang 12px; Sheet padding 16px (top 10px); Button padding ngang 24px (medium) / 16px (small) `[ZALO]` (`zaui.css`, spec Sheet).

## 4. Corner radius

`[ZALO]` `/docs/MA/zaui/foundation/CornerRadius`: 5 giá trị `corner_04` 4px · `corner_08` 8px · `corner_12` 12px · `corner_16` 16px · `corner_100` 9999px. Sheet: 16px (góc trên) `[ZALO]`. Logo Mini App: bo góc = **20% chiều rộng** (60 → 12, 80 → 16) `[ZALO]` `/docs/MA/zaui/foundation/MiniAppLogo`. `zaui-tokens` **không** có token radius → tự khai báo trong Tailwind `[ZALO]`.

## 5. Shadow

`[ZALO]` `/docs/MA/zaui/foundation/Shadow` (tiêu đề trang ghi nhầm "Mini App Logo"): **Shadow Bottom** (bóng dưới vật, dùng cho hầu hết trường hợp) và **Shadow Top** (bóng trên vật, tạo phân tách cho vật không dùng được bóng dưới, ví dụ Bottom Sheet). Docs không ghi giá trị.
`zaui-tokens`: `--box-shadow-raised`, `--box-shadow-overlay`, `--box-shadow-overflow` đều = `0px 2px 8px rgba(0, 0, 0, 0.11)` `[ZALO]`. Shadow Top `[KHUYẾN NGHỊ]`: `0px -2px 8px rgba(0, 0, 0, 0.11)` (đảo trục y).

## 6. Level / z-index

`[ZALO]` `/docs/MA/zaui/foundation/LevelSpecification`: Level 1 nội dung chính · Level 2 header, navigation · Level 3 overlay · Level 4 action sheet.
Giá trị thực tế trong `zaui.css` 1.11.15-2 `[ZALO]`: `.zaui-header` 999 · `.zaui-bottom-navigation-fixed` 999 · `.zaui-mask`, `.zaui-modal-wrapper` 1000 · `.zaui-snackbar` 1001 · ImageViewer 9999–10000. Phần tử tự dựng: nội dung < 999; thanh cố định tự dựng = 999; overlay tự dựng ≥ 1000 `[KHUYẾN NGHỊ]`. `Modal`, `Sheet`, `BottomNavigation`, `SnackbarProvider`, `openSnackbar` có prop `zIndex`.

---

## 7. Safe area

Khi ẩn action bar / status bar (`app-config.json`: `actionBarHidden`, `statusBar: "hidden" | "transparent"`, `hideIOSSafeAreaBottom`, `hideAndroidBottomNavigationBar`; hoặc `configAppView`, từ SDK 2.25.0 / Zalo 23.02.01.r2), nội dung có thể bị tai thỏ/Home Indicator che → phải chừa khoảng an toàn `[ZALO]` (`/docs/MA/devtools/app-config`, `/docs/MA/api/user-interface/view/configAppView`).

| Biến | Định nghĩa | Nguồn |
|---|---|---|
| `--zaui-safe-area-inset-top` | `env(safe-area-inset-top, 0px)`; trên Android `configAppView({ statusBarType: "hidden"\|"transparent", actionBar: { hide: true } })` ghi đè thành chiều cao status bar (px) | `[ZALO]` `zaui.css` 1.11.15-2, mã nguồn `zmp-sdk` 2.54.0 |
| `--zaui-safe-area-inset-bottom` / `-left` / `-right` | `env(safe-area-inset-*, 0px)` | `[ZALO]` `zaui.css` |
| `--zaui-safe-area-top` / `--zaui-safe-area-bottom` | "tính theo px, không bị ảnh hưởng = 0" | `[ZALO]` chỉ ở trang lưu trữ `/docs/MA/zaui/1.10.0/SafeAreas`; **không có** trong `zaui.css`/`zmp-sdk` hiện tại `[CHƯA XÁC MINH]` app Zalo còn inject hay không |

Theo `zaui.css` hiện tại (thứ thực sự chạy), viết với fallback:

```css
.page-content {
  padding-top: calc(44px + var(--zaui-safe-area-inset-top, env(safe-area-inset-top, 0px))); /* khi dùng <Header> */
  padding-bottom: var(--zaui-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
}
.fixed-cta { bottom: 0; padding-bottom: calc(12px + var(--zaui-safe-area-inset-bottom, 0px)); }
```

- `Header`, `BottomNavigation`, `Sheet`, `Sheet.Actions` đã tự cộng safe area (từ zmp-ui 1.6.0 theo docs v1.10.0; xác nhận trong `zaui.css` 1.11.15-2) `[ZALO]`. Class `.no-safe-area` trên tổ tiên bỏ padding đáy của BottomNavigation `[ZALO]` (`zaui.css`).
- `index.html` của template chính thức có `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover">` `[ZALO]`; giữ `viewport-fit=cover`, thiếu nó `env(safe-area-inset-*)` trên iOS trả 0 `[KHUYẾN NGHỊ]`.

---

## 8. Theme / dark mode

- `<App theme="light" | "dark">` gắn `zaui-theme` lên `<body>`; mọi style dark của ZaUI viết dạng `body[zaui-theme="dark"] …` dùng biến `--zaui-dark-*` `[ZALO]` (mã nguồn `App`, `zaui.css`).
- Theo theme của app Zalo: `theme={getSystemInfo().zaloTheme}` (template chính thức; `getSystemInfo` từ `zmp-sdk`, trường `zaloTheme: string`) `[ZALO]`.
- Đổi lúc chạy: `const [theme, setTheme] = useTheme(); setTheme({ mode: "dark" })` — prop `theme` chỉ đọc lúc mount `[ZALO]`.
- Header native theo theme: `app-config.json` → `"headerColor": { "light": "#ffffff", "dark": "#000000" }`, `"textColor": { "light": "black", "dark": "white" }` (iOS ≥ 22.03.01.r2, Android ≥ 21.09.01; bản cũ dùng `light`) `[ZALO]` `/docs/MA/devtools/app-config`. Title/icon header chỉ có 2 màu **trắng/đen** `[ZALO]` (spec Header).
- CSS tự viết: `body[zaui-theme="dark"] .card { background: #252627; }` hoặc Tailwind `dark:` (mục 9).

## 9. Tailwind

Template chính thức (`zmp-blank-templates`, Tailwind 3.4) chỉ có `darkMode: ["selector", '[zaui-theme="dark"]']` `[ZALO]`; template **không** cài `zaui-tokens` — phần màu/shadow/radius dưới đây là cấu hình đề xuất `[KHUYẾN NGHỊ]` (đã chạy thử Tailwind 3.4.19 + `zaui-tokens@0.1.8`: sinh đúng `bg-zaui-blue-55`, `shadow-raised`, `rounded-zaui-8`, `dark:`):

```js
// tailwind.config.js
const zaui = require("zaui-tokens/tailwind.config.json"); // JSON → require được cả khi package là ESM

module.exports = {
  darkMode: ["selector", '[zaui-theme="dark"]'],      // khớp attribute App gắn lên body
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: { zaui: zaui.colors },                    // → bg-zaui-blue-55, text-zaui-gray-60  [KHUYẾN NGHỊ: namespace]
      boxShadow: { raised: zaui.boxShadow.raised },     // 0 2px 8px rgba(0,0,0,.11)
      borderRadius: { "zaui-4": "4px", "zaui-8": "8px", "zaui-12": "12px", "zaui-16": "16px" },
    },
  },
};
```

- Docs Colors hướng dẫn `extend: { colors: config.colors }` `[ZALO]`, nhưng cách này trộn vào palette mặc định: `blue-50`/`blue-100`/`gray-50`/`gray-100`/`red-50`… của Tailwind bị **đè** bằng giá trị ZaUI (ví dụ `blue-100` → `#001029`), trong khi `blue-200…900` vẫn là của Tailwind → dễ ra màu sai. Dùng namespace `zaui` như trên `[KHUYẾN NGHỊ]`.
- `zaui-tokens` không có radius/typography khớp docs → khai báo tay như trên `[KHUYẾN NGHỊ]`.
- Import CSS: `zmp-ui/zaui.css` trước Tailwind để utility class thắng khi cần ghi đè `[KHUYẾN NGHỊ]` (thứ tự này có trong template `[ZALO]`).
- Tailwind không áp style mới ở Device Mode với Vite 2.6.x → nâng Vite `[ZALO]` `/docs/MA/intro/getting-started/frequently-solved-issues`.

---

## 10. Icon `zi-*` (181 icon, khớp docs ↔ `.d.ts`)

`<Icon icon="zi-search" size={24} />`. Ký hiệu `±` = có thêm bản `-solid` `[ZALO]` `/docs/MA/zaui/foundation/Icons`, `icon/index.d.ts`.

- **Arrow** — `zi-arrow-down` · `zi-arrow-left` · `zi-arrow-right` · `zi-arrow-up` · `zi-auto`± · `zi-backup-arrow-solid` · `zi-chevron-double-down` · `zi-chevron-double-up` · `zi-chevron-down` · `zi-chevron-left` · `zi-chevron-left-header` · `zi-chevron-right` · `zi-chevron-up` · `zi-download`± · `zi-reorder-solid` · `zi-reply`± · `zi-retry`± · `zi-share`± · `zi-share-external-1` · `zi-share-external-2` · `zi-unfold-less` · `zi-unfold-more` · `zi-upload`
- **Basic** — `zi-add-story` · `zi-ban` · `zi-bullet-solid` · `zi-check` · `zi-check-circle`± · `zi-close` · `zi-close-circle`± · `zi-copy` · `zi-delete` · `zi-drag-indicator-solid` · `zi-filter`± · `zi-home` · `zi-leave`± · `zi-list-1` · `zi-list-2` · `zi-minus-circle`± · `zi-more-diamond-solid` · `zi-more-grid`± · `zi-more-horiz`± · `zi-more-vert` · `zi-plus` · `zi-plus-circle`± · `zi-radio-checked` · `zi-radio-unchecked` · `zi-save-to-collection` · `zi-search` · `zi-setting` · `zi-tune`
- **Time** — `zi-calendar`± · `zi-clock-1`± · `zi-clock-2`± · `zi-memory` · `zi-reminder`± · `zi-reminder-delete`
- **Tools** — `zi-file` · `zi-inbox` · `zi-note` · `zi-note-delete` · `zi-pcline` · `zi-poll`± · `zi-qrline` · `zi-truyen-file` · `zi-wallpaper`
- **Edit** — `zi-edit`± · `zi-edit-delete`± · `zi-edit-text`± · `zi-post`
- **Communication** — `zi-at` · `zi-bubble-multiselect` · `zi-call`± · `zi-chat`± · `zi-grid-solid` · `zi-location`± · `zi-mic` · `zi-quote`± · `zi-recall` · `zi-send-solid` · `zi-user-window-solid` · `zi-video`± · `zi-video-group` · `zi-wifi` · `zi-wifi-off`
- **Media** — `zi-add-photo` · `zi-camera` · `zi-gallery` · `zi-link` · `zi-livestream` · `zi-pause`± · `zi-photo`± · `zi-photo-search` · `zi-play`±
- **User** — `zi-add-member`± · `zi-add-user`± · `zi-admin` · `zi-create-group`± · `zi-group`± · `zi-members`± · `zi-stranger`± · `zi-switch-users`± · `zi-user`± · `zi-user-check` · `zi-user-circle`± · `zi-user-search`± · `zi-user-settings`±
- **Backup** — `zi-backup-solid` · `zi-backup-success-solid` · `zi-backup-warning-solid`
- **Bookmark** — `zi-bookmark` · `zi-bookmark-delete` · `zi-favorite-list` · `zi-heart`± · `zi-pin`± · `zi-star`± · `zi-unpin`
- **Signage** — `zi-exclamation` · `zi-help-circle` · `zi-info-circle`± · `zi-warning`± · `zi-warning-circle`±
- **Privacy** — `zi-hide` · `zi-key-solid` · `zi-lock`± · `zi-lock-open-solid` · `zi-notif` · `zi-notif-off`± · `zi-notif-ring` · `zi-shield-solid` · `zi-unhide` · `zi-unlock`±

Icon không có trong bộ → SVG inline cùng kích thước 24px và độ nét tương đương, không thêm thư viện icon lớn `[KHUYẾN NGHỊ]`.
