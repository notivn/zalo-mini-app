# ZaUI (`zmp-ui`) — Catalog component & hook

**Mục đích:** tra cứu nhanh mọi export của `zmp-ui@1.11.15-2`: dùng để làm gì, props chính, ví dụ tối thiểu, bẫy hay gặp.
**Nguồn:** `/docs/MA/zaui` và các trang con `zaui/layout/*`, `zaui/container/*`, `zaui/display/*`, `zaui/form/*`, `zaui/overlay/*`, `zaui/specs/*` (cập nhật 9/11/2026); type definitions + `zaui.css` + mã nguồn `esm/` của `zmp-ui@1.11.15-2` (npm, tag `latest`, "Released on: October 14, 2026"); template `github.com/Zalo-MiniApp/zmp-blank-templates`.
**Kiểm chứng:** 2026-11-27.

> Docs render ví dụ dạng demo nên không có JSX gốc; mọi ví dụ dưới đây dựng theo `.d.ts`. Khi docs và `.d.ts` lệch nhau, file này **theo `.d.ts`/mã nguồn** (là thứ thực sự chạy) và ghi rõ chỗ lệch. Docs tự ghi "bản mới nhất là v1.11.0"; npm `latest` là `1.11.15-2`, `next` là `1.12.0-beta.1` (chưa kiểm chứng).
> Nhãn: `[ZALO]` = docs hoặc `.d.ts`/`zaui.css`/mã nguồn package chính thức · `[KHUYẾN NGHỊ]` · `[CHƯA XÁC MINH]`.

## 0. Export và component con (chính xác theo `index.d.ts`)

```ts
import {
  App, ZMPRouter, AnimationRoutes, Page, Header, BottomNavigation, Tabs,          // layout
  Box, Stack, ZBox, Center, Cluster, Grid,                                        // container
  Text, Avatar, Icon, List, Progress, Spinner, Swiper, ImageViewer, Calendar,     // display
  Button, Input, Select, Picker, DatePicker, Checkbox, Radio, Switch, Slider,     // form
  Modal, Sheet, SnackbarProvider,                                                 // overlay
  useNavigate, useSnackbar, useTheme,                                             // hooks
  Route, useLocation, useParams, useSearchParams, useRouteError,                  // re-export react-router-dom
} from "zmp-ui";
```

| Component con | Tên đúng | Ghi chú |
|---|---|---|
| Text | `Text.Title`, `Text.Header` | |
| Input | `Input.Password`, `Input.Search`, `Input.TextArea`, `Input.OTP` | docs tách thành trang Password/Search/TextArea/OTP |
| Select | `Select.Option`, **`Select.OtpGroup`** | tên có lỗi chính tả; **không có** `Select.OptGroup` |
| Sheet | **`Sheet.Actions`** | docs ghi `const { Action } = Sheet` — **sai so với package** |
| Checkbox / Radio | `Checkbox.Group`, `Radio.Group` | |
| List | `List.Item` | |
| Avatar | `Avatar.Group` | có trong mã nguồn; `.d.ts` khai báo `AvatarGroupProps` nhưng không gắn vào kiểu `Avatar` → TS có thể báo lỗi, ép kiểu nếu cần `[ZALO]` |
| BottomNavigation | `BottomNavigation.Item` | |
| Tabs | `Tabs.Tab` | |
| Swiper | `Swiper.Slide` | |

Không có component riêng: `Snackbar` (dùng hook), `ActionSheet` (là `Sheet.Actions`), `SafeArea` (dùng biến CSS — xem `tokens.md`).

---

# A. Layout & điều hướng

## `App`
Root của ứng dụng, cung cấp context theme `[ZALO]` `/docs/MA/zaui/layout/App`.

| Prop | Kiểu | Mặc định |
|---|---|---|
| `theme` | `"dark" \| "light"` | `"light"` |
| `children`, `id` | | |

Gotcha `[ZALO]` (mã nguồn): `theme` chỉ dùng làm state khởi tạo; `App` set `document.body.setAttribute("zaui-theme", theme)`. Đổi theme lúc chạy → `useTheme`. Template chính thức truyền `theme={getSystemInfo().zaloTheme}` để theo theme của app Zalo.

## `ZMPRouter`
Wrapper của `BrowserRouter` đã cấu hình `basename` cho Mini App `[ZALO]` `/docs/MA/zaui/layout/ZMPRouter`.

| Prop | Kiểu | Mặc định | Ghi chú |
|---|---|---|---|
| `children` | ReactNode | — | nhận `<Routes>` hoặc `<AnimationRoutes>` |
| `memoryRouter` | boolean | `false` | dùng `MemoryRouter` (tự quản history) |

- `memoryRouter` → **mất nút back mặc định trên header native**, phải ẩn action bar và tự làm header `[ZALO]`.
- Basename: `/zapps/<window.APP_ID>` khi `NODE_ENV=production` hoặc query `env=TESTING|TESTING_LOCAL|DEVELOPMENT`; ngoài ra `window.BASE_PATH || ""` `[ZALO]` (mã nguồn).

## `AnimationRoutes`
Thay `<Routes>` để có hiệu ứng chuyển trang. Prop duy nhất: `children` (các `<Route>`) `[ZALO]`.

```tsx
<ZMPRouter>
  <AnimationRoutes>
    <Route path="/" element={<HomePage />} />
    <Route path="/product/:id" element={<ProductPage />} />
  </AnimationRoutes>
</ZMPRouter>
```

## `useNavigate` (bản mở rộng của ZaUI)
`[ZALO]` `/docs/MA/zaui/layout/ZMPRouter`, `useNavigate/index.d.ts`.

```ts
import { useNavigate } from "zmp-ui"; // không lấy từ react-router-dom nếu cần option animate/direction
const navigate = useNavigate();
navigate(-1);                                   // back
navigate("/product/12", { state: { from: "home" } });
navigate("/login", { replace: true, animate: false });
navigate({ pathname: "/search", search: "?q=ao" }, { direction: "backward" });
```

| Option | Kiểu | Tác dụng |
|---|---|---|
| `replace`, `state` (+ các option khác của `NavigateOptions`) | | như react-router |
| `animate` | boolean | `false` = không hiệu ứng (khi dùng `AnimationRoutes`) |
| `direction` | `"forward" \| "backward"` | ép hướng hiệu ứng |

## `Page`
Khung một trang, quản lý cuộn `[ZALO]` `/docs/MA/zaui/layout/Page`. Kế thừa mọi thuộc tính HTML của `<div>`.

| Prop | Kiểu | Mặc định | Dùng khi |
|---|---|---|---|
| `resetScroll` | boolean | `true` | về đầu trang khi điều hướng |
| `restoreScroll` | boolean | `false` | trang trong Tabs — luôn khôi phục vị trí |
| `restoreScrollOnBack` | boolean | `false` | trang thường — chỉ khôi phục khi back/vuốt/`navigate(-1)` |
| `hideScrollbar` | boolean | `false` | |
| `name` | string | — | khoá lưu vị trí cuộn cho `restoreScroll` (mặc định dùng `pathname`) |

- `restoreScrollOnBack` lưu theo `location.key`, **không cần** `name`; `restoreScroll` dùng `name || pathname` `[ZALO]` (mã nguồn).
- Dùng `restoreScroll*` ngoài `ZMPRouter` → **throw Error** `[ZALO]` (mã nguồn).
- `.zaui-page` có `min-height: 100vh; height: 100%; overflow: auto` — trang là vùng cuộn, không phải `body` `[ZALO]` (`zaui.css`).
- Trạng thái đặc biệt (phân trang, infinite scroll, menu thu gọn) → lưu global state, đừng dựa vào restore scroll `[ZALO]`.

## `Header`
Thanh tiêu đề tự dựng `[ZALO]` `/docs/MA/zaui/layout/Header`.

| Prop | Kiểu | Mặc định |
|---|---|---|
| `title` | string | — |
| `showBackIcon` | boolean | `true` |
| `backIcon` | ReactNode | `<Icon icon="zi-chevron-left" />` |
| `onBackClick` | `(e) => void` | `navigate(-1)` |
| `backgroundColor`, `textColor` | string | — |
| `className`, `style`, `id` | | |

```tsx
<Page style={{ paddingTop: "calc(44px + var(--zaui-safe-area-inset-top, 0px))" }}>
  <Header title="Giỏ hàng" showBackIcon={false} />
  {/* nội dung */}
</Page>
```

- `position: fixed; top: 0; height: calc(var(--zaui-safe-area-inset-top) + 44px); z-index: 999` → nội dung phải tự chừa `padding-top` `[ZALO]` (`zaui.css`).
- Có 2 loại header: native (Zalo vẽ, cấu hình `app-config.json`, không tuỳ biến trong Mini App) và component này; "Các Mini App mới mặc định dùng loại này" `[ZALO]`. Dùng component thì ẩn action bar (`"actionBarHidden": true` hoặc `configAppView({ actionBar: { hide: true } })`) để không có 2 thanh `[KHUYẾN NGHỊ]`.
- Nút back chỉ ở trang thứ cấp (`showBackIcon={false}` ở trang chủ); hạn chế nút "home" ở vùng trái `[ZALO]`.
- Header cần `useNavigate` → phải nằm trong `ZMPRouter` `[ZALO]` (mã nguồn).

## `BottomNavigation` / `BottomNavigation.Item`
Thanh điều hướng đáy `[ZALO]` `/docs/MA/zaui/layout/BottomNavigation`.

| `BottomNavigation` | Kiểu | Mặc định |
|---|---|---|
| `activeKey` / `onChange(key)` | string | — (controlled) |
| `defaultActiveKey` | string | key item đầu tiên; đổi sau mount không tác dụng |
| `fixed` | boolean | `false` (bật → `position: fixed; bottom: 0; z-index: 999`) |
| `zIndex` | number | — |

| `BottomNavigation.Item` | Kiểu | Ghi chú |
|---|---|---|
| `label` | ReactNode | **bắt buộc** |
| `icon`, `activeIcon` | ReactNode | `activeIcon` ghi đè `icon` khi active |
| `linkTo` | string | tự `navigate(linkTo, { animate: true, direction })` — hướng tính theo thứ tự tab; chỉ dùng với `ZMPRouter` + `AnimationRoutes` |
| `onClick` | `(e) => void` | nếu có thì **bỏ qua** `linkTo` |
| `itemKey` | string | |

```tsx
import { BottomNavigation, Icon, useLocation } from "zmp-ui";

const TABS = [
  { path: "/", label: "Trang chủ", icon: "zi-home" },
  { path: "/orders", label: "Đơn hàng", icon: "zi-list-1" },
  { path: "/profile", label: "Cá nhân", icon: "zi-user" },
] as const;

export function AppTabs() {
  const { pathname } = useLocation();
  return (
    <BottomNavigation fixed activeKey={pathname}>
      {TABS.map((t) => (
        <BottomNavigation.Item key={t.path} linkTo={t.path} label={t.label}
          icon={<Icon icon={t.icon} />} />
      ))}
    </BottomNavigation>
  );
}
```

- Active key là **React `key`** của Item; không tự sync URL → truyền `activeKey` từ `useLocation()` `[ZALO]` (mã nguồn).
- Chiều cao `48px + var(--zaui-safe-area-inset-bottom)`; nội dung trang cần `padding-bottom` tương ứng khi `fixed` `[ZALO]` (`zaui.css`).
- Số tab: **≤ 4** (tiêu chí kiểm duyệt `/docs/MA/intro/censorship-overview` + Design Guidelines); trang component ghi "4–6 mục" — mâu thuẫn, **theo 4** vì là tiêu chí duyệt. Luôn mở tab đầu khi khởi động; quay lại tab thì giữ vị trí tương tác cũ `[ZALO]`.
- Dùng `activeIcon` với bản `-solid` chỉ khi icon đó có bản solid (`zi-home` **không** có) — xem danh mục icon trong `tokens.md`.
- `activeKey` không khớp item nào (ví dụ đang ở trang chi tiết) → component tự rơi về item theo index cũ (mặc định item đầu); muốn đúng thì map pathname → tab cha. Có `< 2` item → `console.warn` `[ZALO]` (mã nguồn).

## `Tabs` / `Tabs.Tab`
Phân nhóm nội dung đồng cấp `[ZALO]` `/docs/MA/zaui/layout/Tabs`.

| `Tabs` | Kiểu | Mặc định |
|---|---|---|
| `activeKey` / `onChange(key)` / `defaultActiveKey` | string | — |
| `items` | `Tab[]` | thay cho children |
| `scrollable` | boolean | `false` |
| `bottomBar` | boolean | `false` |
| `destroyInactiveTabPane` | boolean | `false` |
| `onTabClick(key, e)`, `renderTabBar(props)` | | |

`Tabs.Tab`: `label` (ReactNode), `disabled`, `children`; key định danh = React `key`.

```tsx
<Tabs activeKey={tab} onChange={setTab} scrollable>
  <Tabs.Tab key="all" label="Tất cả"><OrderList status="all" /></Tabs.Tab>
  <Tabs.Tab key="done" label="Hoàn tất"><OrderList status="done" /></Tabs.Tab>
</Tabs>
```

Dùng khi ≥ 2 tab, số tab cố định (không phụ thuộc input), nội dung mỗi tab ngắn `[ZALO]`. Trang trong tab nên `restoreScroll`.

---

# B. Container / layout primitives

## `Box`
Wrapper có margin/padding theo spacing system + flex nhanh `[ZALO]` `/docs/MA/zaui/container/Box`. Kế thừa `React.HTMLProps<HTMLDivElement>`.

| Prop | Kiểu | Ghi chú |
|---|---|---|
| `m p mt mr mb ml mx my pt pr pb pl px py` | number | **level 0–10**, giá trị = level × 4px |
| `flex`, `flexWrap` | boolean | |
| `flexDirection` | `row \| row-reverse \| column \| column-reverse` | |
| `justifyContent` / `alignItems` / `alignContent` | giá trị flex CSS | |
| `textAlign`, `verticalAlign` | | |
| `width`, `height` | number | |
| `noSpace` (margin/padding 0), `inline` (inline-block) | boolean | `false` |

```tsx
<Box p={4} flex justifyContent="space-between" alignItems="center">…</Box> {/* padding 16px */}
```

## `Stack`, `Cluster`, `Grid`, `Center`, `ZBox`
Layout primitives (mô hình "Every Layout") `[ZALO]` `/docs/MA/zaui/container/*`.

| Component | Props (mặc định) |
|---|---|
| `Stack` — xếp dọc, cách đều | `space` (`var(--s1)`), `recursive` (`false`), `splitAfter` (`null`) |
| `Cluster` — nhóm ngang có gap, tự xuống dòng | `justify` (`flex-start`), `align` (`flex-start`), `space` (`var(--s1)`) |
| `Grid` — lưới | `columnCount` (`1`), `min` (`250px`, dùng trong `minmax(min(x,100%),1fr)`), `rowSpace`/`columnSpace` (`var(--s1)`) |
| `Center` — căn giữa ngang | `max` (`var(--measure)`), `andText` (`false`), `gutters` (`null`), `intrinsic` (`false`) |
| `ZBox` — box có padding/viền đều 4 phía | `padding` (`var(--s1)`), `borderWidth` (`var(--border-thin)`), `invert` (`false`) |

> ⚠️ `--s1`, `--measure`, `--border-thin` **không được định nghĩa** trong `zaui.css` 1.11.15-2 → mặc định thực tế = 0/không hợp lệ. Luôn truyền giá trị (`<Stack space="12px">`) hoặc khai báo các biến này trong `:root` `[ZALO]` (grep `zaui.css`; `Stack` inject `<style>` với `margin-block-start: <space>`).

Triết lý ZBox: padding/border áp đều 4 cạnh; khoảng cách giữa phần tử dùng `margin` qua cha (Stack) để viền không chồng gấp đôi `[ZALO]`.

---

# C. Hiển thị

## `Text`, `Text.Title`, `Text.Header`
`[ZALO]` `/docs/MA/zaui/display/Text`; kích thước thực tế từ `zaui.css`.

| Component | `size` | Kích thước thực tế (size/line-height, weight) |
|---|---|---|
| `Text` | `xLarge large normal small xSmall xxSmall xxxSmall xxxxSmall` (+ `bold`) | 18/24 · 16/22 · 15/20 · 14/18 · 13/18 · 12/16 · 11/16 · 10/14; weight 400, `bold` → 500 |
| `Text.Title` | `xLarge large normal small` | 22/26 · 20/26 · 18/24 · 15/20; weight 500 |
| `Text.Header` | `normal small` | 16/22 · 15/22; weight 500 |

`Text` không có `size` → 15/20. Kế thừa `HTMLProps<HTMLSpanElement>` (trừ `size`).

## `Icon`
`<Icon icon="zi-search" size={24} />` — `icon`: `keyof IconString` (181 giá trị `zi-*`), `size` (px), `className`, `style` `[ZALO]`. Danh mục: `tokens.md` §10.

## `Avatar` / `Avatar.Group`
| Prop | Kiểu | Mặc định |
|---|---|---|
| `src`, `size` (number) | | |
| `online`, `blocked` | boolean | `false` |
| `story` | `"default" \| "seen"` | — |
| `backgroundColor` | `"BLUE-BLUELIGHT" \| "PURPLE-BLUE" \| "SKYBLUE-GREEN" \| "GREEN-GREENLIGHT"` | tự tính nếu children là chuỗi |
| `onClick`, `children` | | children = chữ viết tắt khi không có ảnh |

`Avatar.Group`: `maxCounter` (`3`), `total`, `horizontal` (`false`), `onCounterClick` `[ZALO]` (`.d.ts`).

## `List` / `List.Item`
```tsx
type Item = { id: string; name: string; note: string };
const navigate = useNavigate();
<List dataSource={items}
  renderItem={(raw) => {
    const it = raw as Item; // List được khai báo là CompoundedComponent<unknown> → item kiểu unknown, phải ép kiểu
    return <List.Item key={it.id} title={it.name} subTitle={it.note}
      suffix={<Icon icon="zi-chevron-right" />} onClick={() => navigate(`/item/${it.id}`)} />;
  }} />
```
`List`: `dataSource`, `renderItem(item, index, loading)`, `loading` (`false`), `divider` (`true`), `noSpacing` (`false`); `children` bị bỏ qua khi có `dataSource`. `List.Item`: `title`, `subTitle`, `prefix`, `suffix`, `brackets`, `children`, `onClick` `[ZALO]`.
- ⚠️ `loading` **không hiển thị gì**: mã nguồn chỉ thêm class `zaui-list-loading` (không có rule CSS nào trong `zaui.css`) và truyền `loading` vào tham số thứ 3 của `renderItem` → tự render skeleton/`Spinner` khi đang tải `[ZALO]` (`esm/components/list/list.js`, grep `zaui.css`).
- `.d.ts` khai báo `List: CompoundedComponent<unknown>` → `renderItem` nhận `unknown`; ép kiểu bên trong như trên (chú thích `(it: Item) =>` chỉ qua được khi `strictFunctionTypes: false` như template) `[ZALO]` (`list/index.d.ts`).

## `Progress`
`completed` (**bắt buộc** trong `.d.ts`, docs ghi default 0), `maxCompleted` (`100`), `showLabel` (`false`), `formatLabel(current, max)`, `strokeWidth` (`4`), `strokeColor`, `trailColor` `[ZALO]`.

## `Spinner`
`visible` (`true`), `logo` (ReactNode ở giữa) `[ZALO]`.

## `Swiper` / `Swiper.Slide`
```tsx
import type { SwiperRefObject } from "zmp-ui/swiper"; // mỗi component có subpath typings: zmp-ui/<tên-thư-mục>
const ref = useRef<SwiperRefObject>(null);
<Swiper ref={ref} autoplay loop duration={3000} afterChange={setIndex}>
  <Swiper.Slide><img src={banner1} alt="" /></Swiper.Slide>
</Swiper>
```
`autoplay` (`false`), `duration` (ms, cần `autoplay`), `loop` (`false`), `dots` (`true`), `defaultActive`, `disableSwipe` (`false`), `afterChange(i)`; ref `{ activeIndex, goTo(i), next(), prev() }` `[ZALO]`.

## `ImageViewer`
```tsx
<ImageViewer images={[{ src, alt }]} activeIndex={0} visible={open} onClose={() => setOpen(false)} />
```
`images` (**bắt buộc**), `activeIndex`, `visible` (`false`), `onClose`, `maskStyle`, `maskClassName` `[ZALO]`. Toàn màn hình, zoom, vuốt; `z-index` 9999.

## `Calendar`
Hiển thị lịch; **cần chọn ngày → dùng `DatePicker`** `[ZALO]`. Props: `value`, `defaultValue`, `onSelect(date, info)`, `onPanelChange(date, mode)`, `disabledDate`, `cellRender`, `fullCellRender`, `headerRender`, `daysOfWeekRender`, `dayOfWeekNameRender`, `locale`, `fullscreen`, `startOfWeek` (`0`–`6`, mặc định `0` = CN), `numberOfWeek` (`"auto"`), `dayOfWeekNameFormat` (`"short" | "long"`), `autoHeight`.
Lệch nhau: docs ghi `startOfWeek` kiểu chuỗi `'0'..'6'`, `.d.ts` là **số** `0..6` → dùng số.

---

# D. Form

## `Button`
| Prop | Giá trị | Mặc định |
|---|---|---|
| `variant` | `primary` / `secondary` / `tertiary` | `primary` |
| `type` | `highlight` / `danger` / `neutral` | `highlight` |
| `size` | `large` (48px) / `medium` (40px) / `small` (32px) | `.d.ts` ghi `medium`, nhưng mã nguồn không đặt mặc định → không truyền thì nút theo `.zaui-btn` gốc cao **48px**, `min-width: 120px` (như `large`); cần 40px thì truyền `size="medium"` `[ZALO]` (`esm/components/button/index.js`, `zaui.css`) |
| `htmlType` | `button` / `submit` / `reset` | `button` |
| `loading`, `disabled`, `fullWidth` | boolean | `false` |
| `prefixIcon`, `suffixIcon`, `icon` | ReactNode | `icon` không có children → icon button |

```tsx
<Button fullWidth size="large" loading={submitting} onClick={submit}>Đặt hàng</Button>
<Button variant="secondary" type="danger" onClick={askDelete}>Xoá</Button>
<Button variant="tertiary" icon={<Icon icon="zi-more-horiz" />} aria-label="Thêm" />
```

- ⚠️ `type` là **loại màu**, không phải `type` HTML; submit form dùng `htmlType="submit"` `[ZALO]`.
- Chiều cao từ `zaui.css`; icon-only small là 32×32 → dưới ngưỡng 44 pt của kiểm duyệt; đặt trong vùng chạm lớn hơn (padding) `[KHUYẾN NGHỊ]`.
- Chuẩn thiết kế `[ZALO]` (`/docs/MA/zaui/form/Button`): Large khi nút nằm trên page (dock đáy → thêm divider); Small trong section nhỏ; Button Group chỉ **1 Primary**, ngang → Primary **bên phải**, dọc → Primary **trên cùng**; Label Button cho hành động xác nhận/quan trọng, Icon Button cho hành động bổ trợ. States: Pressed, Loading, Disabled.

## `Input` và họ hàng
`Input` kế thừa `InputHTMLAttributes` (trừ `size`, `prefix`, `type`) `[ZALO]`.

| Prop | Kiểu | Mặc định |
|---|---|---|
| `type` | `"text" \| "password" \| "number"` | — (chỉ 3 giá trị; cần bàn phím số/điện thoại → `inputMode`/`pattern` HTML) |
| `size` | `small \| medium \| large` | `medium` |
| `label`, `helperText`, `errorText` | | `errorText` thay `helperText` khi `status="error"` |
| `status` | `"" \| "error" \| "success"` | — |
| `clearable` | `boolean \| { mode: "focus" \| "always" }` | `false` |
| `allowClear` | `boolean \| { clearIcon }` | `false` |
| `showCount` | `boolean \| { formatter }` | `false` |
| `maxLength`, `prefix`, `suffix`, `addonBefore/After`, `onPressEnter` | | |

| Biến thể | Props riêng |
|---|---|
| `Input.Password` | `visibilityToggle` (`false`), `iconRender(visible)` |
| `Input.Search` | `onSearch(value, event)` (bấm kính lúp hoặc Enter), `loading` (`false`) |
| `Input.TextArea` | `showCount`, `autoHeight`, `maxLength` |
| `Input.OTP` | `otpLength` (`4`), `show` (`false` = che bằng `*`), `value`, `defaultValue`, `onChange`, `disabled`, `readOnly` |

```tsx
<Input label="Họ tên" value={name} onChange={(e) => setName(e.target.value)}
  status={err ? "error" : ""} errorText={err} clearable />
<Input.OTP otpLength={6} value={otp} defaultValue="" onChange={(e) => setOtp(e.target.value)} show />
```

- `.d.ts` khai báo `value`/`defaultValue` của `OTPProps` là **bắt buộc**; truyền đủ để tránh lỗi TS `[ZALO]`.
- Ref: `InputRef { focus({cursor}), blur, select, setSelectionRange, input }` `[ZALO]`.
- Disabled: ẩn clear icon, helper text, nhãn required `[ZALO]` (spec Input).

## `Select` / `Select.Option` / `Select.OtpGroup`
```tsx
<Select label="Thành phố" placeholder="Chọn thành phố" value={city}
  onChange={(v) => setCity(v as string)} closeOnSelect>
  <Select.OtpGroup label="Miền Bắc">
    <Select.Option value="hn" title="Hà Nội" />
  </Select.OtpGroup>
  <Select.Option value="hcm" title="TP. Hồ Chí Minh" />
</Select>
```
| Prop | Mặc định |
|---|---|
| `value` / `defaultValue` (`string \| number` hoặc mảng khi `multiple`) | — |
| `multiple` | `false` |
| `onChange(selected)` | trả mảng nếu `multiple` |
| `closeOnSelect` | `false` |
| `mask` / **`maskCloseable`** | `true` / `true` |
| `label` (cũng là tiêu đề sheet), `placeholder`, `helperText`, `errorText`, `status`, `name`, `disabled`, `defaultOpen`, `onVisibilityChange` | |

`Select.Option`: `value`, `title`, `disabled`, `children`. Mở dạng bottom sheet.

## `Picker` — chọn theo cột
```tsx
<Picker label="Giờ hẹn" placeholder="Chọn giờ" title="Chọn giờ"
  data={[
    { name: "hour", options: [{ value: 9, displayName: "09" }, { value: 10, displayName: "10" }] },
    { name: "minute", options: [{ value: 0, displayName: "00" }, { value: 30, displayName: "30" }] },
  ]}
  value={{ hour: 9, minute: 0 }}
  onChange={(v) => setTime({ hour: Number(v.hour.value), minute: Number(v.minute.value) })}
  formatPickedValueDisplay={(v) => `${v.hour?.displayName}:${v.minute?.displayName}`}
  action={{ text: "Xong", close: true }} />
```
`data: { name, options: { key?, value, displayName, selected? }[] }[]` (**bắt buộc**, trái→phải). `value`/`defaultValue` là object `{ [cột]: value }`, còn `onChange` trả `{ [cột]: PickerColumnOption }`. `mask` / `maskClosable`: JSDoc `.d.ts` ghi `false`, nhưng mã nguồn mặc định **`true` / `true`** (như Select/DatePicker) — muốn tắt thì truyền `false` tường minh `[ZALO]` (`esm/components/picker/Picker.js`). Khác: `label`, `title`, `placeholder`, `helperText`, `errorText`, `status`, `disabled`, `defaultOpen`, `onVisibilityChange`, `inputClass`, `prefix`, `suffix`, `name` `[ZALO]`.

## `DatePicker`
```tsx
<DatePicker label="Ngày sinh" placeholder="Chọn ngày" value={dob} onChange={(d) => setDob(d)}
  dateFormat="dd/mm/yyyy" columnsFormat="DD-MM-YYYY" locale="vi-VN"
  startYear={1940} endDate={new Date()} title="Ngày sinh" />
```
`value`/`defaultValue` (`Date`), `onChange(value: Date, pickedValue)`, `startDate`/`endDate`, `startYear`/`endYear`, `dateFormat` (ngày `dd`; tháng `mm`, `m`, `MM` chữ, `M` chữ tắt; năm `yyyy`, `yy`), `columnsFormat` (`MM-DD-YYYY | DD-MM-YYYY | YYYY-MM-DD`), `formatPickedValueDisplay(date)`, `locale` (BCP 47), `mask`/`maskClosable` (`true`/`true`), `action`, `label`, `title`, `placeholder`, `helperText`, `errorText`, `status`, `disabled`, `defaultOpen`, `onVisibilityChange`, `inputClass`, `prefix`, `suffix` `[ZALO]`. Mặc định trong mã nguồn đã là `dateFormat="dd/mm/yyyy"`, `columnsFormat="DD-MM-YYYY"`, `locale="vi-VN"`, `startDate` = 01/01/1900 `[ZALO]` (`esm/components/date-picker/index.js`); vẫn nên truyền tường minh để rõ ý `[KHUYẾN NGHỊ]`.

## `Checkbox` / `Checkbox.Group`
`Checkbox`: `value` (**bắt buộc** trong `.d.ts`), `checked`, `defaultChecked`, `onChange` (kiểu `Function`), `label`, `children`, `disabled`, `name`, `size` (`medium | small`), `indeterminate` (`false`).
`Checkbox.Group`: `value`/`defaultValue` (`(string|number)[]`), `onChange(checkedValues)`, `options: CheckboxProps[]`, `disabled`, `name`, `size` `[ZALO]`.

```tsx
<Checkbox.Group value={tags} onChange={setTags}
  options={[{ value: "a", label: "Ưu đãi" }, { value: "b", label: "Tin mới" }]} />
```

## `Radio` / `Radio.Group`
`Radio`: `value`, `checked`, `defaultChecked`, `onChange(event)`, `label`, `children`, `disabled`, `name`, `size` (`medium`).
`Radio.Group`: `value`/`defaultValue`, **`onChange(value)`** (nhận giá trị, không phải event), `options`, `disabled`, `name`, `size` `[ZALO]`.

## `Switch`
Docs chỉ liệt kê `label`, `size` (`medium | small`, mặc định `medium`), `wrapperClassName`; nhưng `.d.ts`: `SwitchProps extends Omit<ComponentPropsWithoutRef<"input">, "size" | "type">` → **có `checked`, `defaultChecked`, `onChange(e: ChangeEvent<HTMLInputElement>)`, `disabled`, `name`** `[ZALO]`.

```tsx
<Switch label="Nhận thông báo" checked={on} onChange={(e) => setOn(e.target.checked)} />
```

## `Slider`
`min` (`0`), `max` (`100`), `step` (`1`), `value`/`defaultValue` (`number` hoặc `[number, number]` cho range), `onChange(value)`, `minRange` (range), `label`, `showValue` (`false`), `renderValue(value)`, `marks` (`boolean | number[]`, `false`), `prefix`, `suffix`, `name` `[ZALO]`.

---

# E. Overlay & phản hồi

## `Modal`
```tsx
<Modal visible={open} title="Xoá đơn hàng?" description="Thao tác này không thể hoàn tác."
  onClose={() => setOpen(false)}
  actions={[
    { text: "Huỷ", close: true },
    { text: "Xoá", danger: true, close: true, onClick: handleDelete },
  ]} />
```
| Prop | Mặc định |
|---|---|
| `visible` + `onClose(e)` (controlled) | `false` |
| `title`, `description` (chỉ text; nội dung khác → `children`), `coverSrc` | |
| `actions: ModalActions[]` — `{ text, highLight?, danger?, close?, disabled?, onClick?, key? }` (+ props Button) | |
| `verticalActions` | `false` |
| `actionsDivider` | **`true`** khi chạy (mã nguồn chỉ bỏ divider khi `actionsDivider === false`); docs và `.d.ts` ghi `false` `[ZALO]` (`esm/components/modal/content.js`) |
| `mask` / `maskClosable` | `true` / `true` |
| `width`, `height`, `zIndex`, `afterClose`, `unmountOnClose` (`false`) | |
| `modalStyle`/`maskStyle`/`modalClassName`/`maskClassName` | |

Chuẩn thiết kế `[ZALO]` `/docs/MA/zaui/overlay/Modal`: tối đa **2 modal chồng nhau**; cao tối đa **80% màn hình**; action mặc định **1 primary (xanh hoặc đỏ) + tối đa 2 secondary**, ngang (chữ dài → dọc); Information Dialog `tapOutsideToDismiss` mặc định **ON**, Promotion Popup mặc định **OFF** (1 primary + tối đa 1 secondary, description ≤ 3 dòng, chỉ dùng đúng ngữ cảnh). Bàn phím: modal đẩy lên cách bàn phím 16px; không đủ chỗ → nội dung thành scroll, input cách bàn phím 32px; cuộn trong dialog không đóng bàn phím. `unmountOnClose` cho dialog lớn dùng một lần.

## `Sheet`
```tsx
<Sheet visible={open} onClose={() => setOpen(false)} title="Chọn địa chỉ"
  autoHeight mask handler swipeToClose>
  <List>{/* … */}</List>
</Sheet>
```
| Prop | Mặc định |
|---|---|
| `visible` + `onClose` | `false` |
| `title`, `children`, `afterClose` | |
| `mask` / `maskClosable` | `true` / `true` |
| `handler` (thanh kéo) / `swipeToClose` | `true` / `.d.ts` ghi `true` nhưng mã nguồn không đặt mặc định. Khi `handler` bật, kéo **thanh handler** xuống là đóng; `swipeToClose` chỉ có tác dụng khi `handler={false}` (kéo trên toàn sheet) `[ZALO]` (`esm/components/sheet/content.js`) |
| `autoHeight` | `false` |
| `snapPoints` (`number[]` 0 = mở hết, 1 = đóng; hoặc `({ sheetModalHeight }) => number[]`), `defaultSnapPoint` (index), `onSnap` | |
| `width` (mặc định full), `height` (mặc định theo nội dung), `zIndex`, `contentRef`, `unmountOnClose` (`false`) | |

Ref `SheetRef { snapTo(i), sheet }`. Container bo `16px 16px 0 0`, tự cộng `padding-bottom: var(--zaui-safe-area-inset-bottom)` `[ZALO]` (`zaui.css`). Spec & loại sheet: `design-guidelines.md` §G.

## `Sheet.Actions` (ActionSheet)
```tsx
<Sheet.Actions visible={open} onClose={() => setOpen(false)} title="Tuỳ chọn" groupDivider
  actions={[
    [{ text: "Chia sẻ", onClick: share, close: true }, { text: "Sao chép liên kết", onClick: copy, close: true }],
    [{ text: "Xoá", danger: true, onClick: askDelete, close: true }],
    [{ text: "Huỷ", close: true }],
  ]} />
```
Props của `Sheet` trừ `handler`, `snapPoints`, `onSnap`; thêm `actions: ActionButton[] | ActionButton[][]` (mảng lồng = nhóm), `divider` (`false`), `groupDivider` (`false`). `ActionButton`: `{ text, highLight?, danger?, close?, disabled?, onClick?, key?, style?, className? }` `[ZALO]`.

## `SnackbarProvider` + `useSnackbar`
```tsx
const { openSnackbar, closeSnackbar, setDownloadProgress } = useSnackbar();
openSnackbar({ text: "Đã lưu", type: "success", duration: 2000 });
openSnackbar({ text: "Mất kết nối mạng", type: "wifi-disconnected", position: "top",
  action: { text: "Thử lại", close: true, onClick: retry } });
```
`SnackbarOptions`: `text`, `type` (`default | success | info | error | warning | loading | download | countdown | wifi-connected | wifi-disconnected`), `duration` (ms), `position` (`top | bottom`), `action` `{ text, onClick, close }`, `icon` (`false`), `prefixIcon`, `verticalAction` (`false`), `zIndex`, `onClose` `[ZALO]`.
Mặc định (mã nguồn): `duration` **2000 ms**, `position` **bottom**, `countdown` 5000 ms; `z-index` 1001 (trên modal). `setDownloadProgress(0–100)` cho `type: "download"`. Đặt `SnackbarProvider` trong `App`, ngoài `ZMPRouter`; `useSnackbar` chỉ chạy trong cây con của Provider `[ZALO]`.
Thay thế không cần Provider: `showToast({ message })` từ `zmp-sdk` (SDK ≥ 2.5.3) `[ZALO]` `/docs/MA/api/user-interface/interative/showToast`.

## `useTheme`
```ts
const [theme, setTheme] = useTheme();           // theme: "light" | "dark" | undefined
setTheme({ mode: theme === "dark" ? "light" : "dark" });
```
Phải nằm trong `<App>` `[ZALO]` (`useTheme/index.d.ts`, mã nguồn `App`).

> ⚠️ **TypeScript không bắt lỗi ở vài chỗ**: `useSnackbar/index.d.ts`, `useTheme/index.d.ts`, `input/index.d.ts`, `select/index.d.ts` import type từ đường dẫn nội bộ không có trong package (`@/react/components/...`, `src/react/...`, `../../utils/statusUtils`) → với `skipLibCheck` (template bật) các kiểu này thành `any`: `openSnackbar({ type: "sai" })`, `setTheme({ mode: "blue" })`, `status` của `Input`/`Select` đều **qua `tsc` mà không báo lỗi**. Đối chiếu giá trị với bảng ở trên `[ZALO]` (đã kiểm bằng `tsc` trên template, zmp-ui 1.11.15-2).

---

# F. Lỗi hay gặp (tổng hợp)

| Triệu chứng | Nguyên nhân | Sửa |
|---|---|---|
| `Element type is invalid… got: undefined` khi dùng action sheet | `Sheet.Action` / `const { Action } = Sheet` | `Sheet.Actions` |
| `Select.OptGroup` undefined | tên thật `Select.OtpGroup` | đổi tên |
| Modal/Sheet không đóng | không cập nhật `visible` trong `onClose` | controlled state |
| Nội dung bị Header che / dính status bar | Header fixed 44px + safe area | `padding-top: calc(44px + var(--zaui-safe-area-inset-top, 0px))` |
| Tab active sai sau back/deeplink | BottomNavigation không sync URL | `activeKey={pathname}` |
| `Stack`/`Cluster` không có khoảng cách | `--s1` chưa định nghĩa | truyền `space` |
| `useSnackbar` lỗi/không hiện | ngoài `SnackbarProvider` | bọc Provider ở root |
| Đổi `theme` prop không đổi giao diện | `App` chỉ đọc theme lúc mount | `useTheme` |
| `useNavigate` không có `animate` | import từ `react-router-dom` | import từ `zmp-ui` |
| Error "Page must be contained with ZMPRouter" | `restoreScroll*` ngoài router | đặt Page trong `ZMPRouter` |
| `List loading` không hiện gì | prop chỉ thêm class, không có CSS | tự render skeleton/`Spinner` |
| `'it' is of type 'unknown'` trong `renderItem` | `List` typed `<unknown>` | ép kiểu trong `renderItem` |
| `Property 'defaultValue' is missing` ở `Input.OTP` | `.d.ts` bắt buộc cả `value` và `defaultValue` | truyền `defaultValue=""` |
