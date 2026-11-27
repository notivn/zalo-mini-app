# Nguồn, độ phủ và trạng thái kiểm chứng

Mục đích: làm cho tuyên bố "dựa trên tài liệu chính thống" **kiểm tra được**. Mỗi file `references/*.md` có phần đầu liệt kê trang nguồn của riêng nó; file này tổng hợp.

**Lần kiểm chứng:** 2026-11-27 · Docs Zalo hiển thị "Cập nhật lần cuối: 9/11/2026" ở hầu hết trang.

---

## 1. Tài liệu chính thống đã đọc

Sitemap `https://docs.zaloplatforms.com/sitemap.xml`, tiền tố `/docs/MA/`: **437 URL**.

| Nhóm | URL trong sitemap | Đã đọc | Skill dùng |
|---|---:|---|---|
| `intro/**` (giới thiệu, bắt đầu, best practice, kiểm duyệt, xin quyền, design guidelines) | 20 | 20 | zalo-mini-app, zmp-release, zaui-design-system |
| `devtools/**` (CLI, VS Code Extension, app-config) | 10 | 10 | zalo-mini-app |
| `api/**` (zmp-sdk) | 87 | 87 + 6 trang có link nhưng thiếu trong sitemap (`api/device/bio-authentication/*`, `api/advertising/*`) | zalo-mini-app |
| `zaui/**` bản hiện hành | ~114 | toàn bộ nhóm container/display/form/foundation/layout/overlay/specs | zaui-design-system |
| `zaui/1.x.0/**` bản cũ | ~122 | bỏ qua (trùng nội dung), chỉ đọc `1.10.0/SafeAreas`, release notes | — |
| `checkoutSdk/**` | 25 | 25 + mã nguồn MAC Debug Tool | zmp-backend-security |
| `openApis/**` (gồm `partner/` — đọc công khai được) | 36 | 36 | zmp-backend-security, zmp-release |
| `eKYC/**` | 18 | 18 | zmp-backend-security |
| `journeyMessage/**` (mới) | 5 | 5 | zmp-backend-security |

Chính sách tại `https://miniapp.zaloplatforms.com/documents/`: `zalo-mini-app-censorship-policy`, `zalo-mini-app-developer-program-agreement` (25/09/2026), `mini-app-verification`, `regulated-products-and-services`, `public-dpa`.

## 2. Nguồn chính thống khác

| Nguồn | Dùng cho |
|---|---|
| npm: `zmp-sdk@2.54.0` (`.d.ts` với `@minimumVersion`, `@zaloOnly`, `@requirePermission`, `@deprecated`), `zmp-ui@1.11.15-2` (`.d.ts`, `zaui.css`), `zmp-cli@4.0.7`, `zmp-cli-core@1.1.8`, `zmp-vite-plugin@1.1.6`, `zaui-tokens@0.1.8`, `zmp-developer-token`, `zmp-openapi-nodejs@2.4.3` | chữ ký API, props, hành vi build, phiên bản |
| `github.com/Zalo-MiniApp` (`zmp-blank-templates` nhánh `vite-5-typescript`, zaui-coffee, zaui-market... ) | cấu trúc dự án, stack, CI/CD |
| Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP, Nghị định 330/2026/NĐ-CP, Nghị định 392/2026/NĐ-CP | `zmp-release/references/pdpd-compliance.md` — siêu dữ liệu từ chinhphu.vn/baochinhphu.vn; **toàn văn đọc từ luatvietnam.vn (nguồn thứ cấp)**. NĐ 392/2026 chưa đối chiếu được trên cổng chính phủ |
| Tài liệu chuẩn công cụ AI: code.claude.com/docs (memory, skills, sub-agents, hooks, settings), agents.md, developers.openai.com/codex, agentskills.io | bố cục `AGENTS.md` / `CLAUDE.md` / `.agents/skills` / `.claude/` |

Nguồn cộng đồng chỉ dùng khi docs im lặng, luôn mang nhãn `[KHUYẾN NGHỊ]`.

## 3. Sửa so với bộ tài liệu trước (07/2026)

| Chủ đề | Trước | Đúng (nguồn) |
|---|---|---|
| Lưu trữ | `setStorage/getStorage` cho object | **deprecated** trong `zmp-sdk@2.54.0` → `nativeStorage.*` (type) |
| `nativeStorage` | không nói cần quyền | **cần Zalo duyệt** (`intro/request-permission`, FSI); dev fallback về localStorage |
| Import | storage/events/LFS chỉ có ở `zmp-sdk/apis` | `zmp-sdk` và `zmp-sdk/apis` export cùng API; chỉ `zmp-sdk` export type |
| `openWebview` | `style` ở cấp trên | nằm trong `config: {}` (type + ví dụ trên trang; bảng tham số trên trang sai) |
| `openShareSheet` | `type: "zmp"` | ngừng từ SDK 2.53.4 → `zmp_deep_link`; `link.chatOnly` mặc định `false` |
| `showFunctionButtonWidget` | token 7 ngày | `interactToken` hiệu lực 1 giờ |
| `-2004` | lỗi deploy quá dung lượng | "Unable to pick media" (`api/errorCode`); lỗi dung lượng chỉ có message "The file size is too large." |
| Vite | bắt buộc `base: "./"` trong config | `zmp-vite-plugin` tự đặt khi build (outDir `www`, target `es2015`) |
| React | 18.2 | template hiện tại `^18.3.1`; state: jotai 2 |
| `zmp create` | có | không tồn tại trong zmp-cli 4.x → `zmp init` |
| Safe area | `--zaui-safe-area-top/bottom` | `--zaui-safe-area-inset-top/bottom/left/right` (`zaui.css` 1.11.15-2) |
| ActionSheet | `Sheet.Action` | `Sheet.Actions` (package); `Select.OtpGroup` |
| Vùng chạm | 7–9mm | **44×44pt** — tiêu chí duyệt chính thức |
| Callback Checkout | trả lỗi để Zalo gọi lại | Zalo **không** gọi lại → đối soát bằng `getOrderStatus` |
| eKYC | đường dẫn `result/fraud-checking`... ; `sign` = HMAC-SHA256 | đường dẫn đúng theo `eKYC/apis/*`; thuật toán `sign` **chưa xác minh** |
| Đăng nhập bên thứ ba | khuyến nghị | **cấm** theo Chính sách kiểm duyệt |
| Mức phạt dữ liệu cá nhân | "chưa có nghị định" | Nghị định 330/2026/NĐ-CP (hiệu lực 19/8/2026) |
| Chính sách "3.3.4" | số điều | nay là 5.3.3 trong Điều khoản (25/09/2026) |
| Feature-detect | so `getSystemInfo().apiVersion` | `apiVersion` = hằng số phiên bản SDK đóng gói (mã nguồn `zmp-sdk` `getSystemInfo.js`) → bắt `-1404` + fallback |
| TypeScript | `npx tsc --noEmit` | template không cài `typescript`; `typescript@latest` (7.x) lỗi TS5108 → `typescript@^5` + script `typecheck` |
| `.env` cho `VITE_*` | `envDir: ".."` | build (`vite build .`) mất biến → `envDir` tuyệt đối (đã kiểm bằng build thật) |
| Test tài khoản thường | trước khi phát hành | bản Dev/Testing chỉ Developer/Admin mở được → đối chiếu quyền khi gửi duyệt, test lại ngay sau publish |
| ZaUI | `List loading` cho trạng thái chờ; default `Picker.mask`, `Modal.actionsDivider`, `Button.size` | `loading` không vẽ gì; default lấy theo mã runtime `zmp-ui` (khác `.d.ts`) |
| Tham số "tùy chọn" | theo docs | type 2.54.0 bắt buộc: `openDocument` share/download/edit, `chooseImage.count`, `getFileInfo.digestAlgorithm`, `getShareableLink.description`... |
| `timingSafeEqual` | so `.length` chuỗi | so độ dài **byte** — chuỗi đa byte làm handler callback thanh toán sập (đã tái hiện) |

## 4. Mâu thuẫn trong tài liệu Zalo — đã ghi cả hai phía

- Bảng tham số `openWebview` (phẳng) vs ví dụ + type (`config`) → theo type.
- Danh sách API cần duyệt khác nhau giữa bảng quyền, trang lỗi thường gặp và type → lấy hợp (union).
- Min SDK `openDocument` 2.48.0 (trang) vs 2.47.0 (type); `openPermissionSetting` 2.27.0 vs 2.27.1.
- Device mode: trang `cli/start` ghi "Vite 2.x", template/CLI hiện tại chạy Vite 5 → theo template.
- `Sheet.Action` (docs) vs `Sheet.Actions` (package) → theo package.
- `resultCode` hoàn tiền: `0` (trang API) vs `2` (mô tả lỗi `-2105`) → theo trang API.
- Một số trang Zalo (censorship-overview, getUserInfo) vẫn trích Nghị định 13/2023 đã hết hiệu lực.

## 5. Khoảng trống đã biết — không suy đoán

- `api/changelog` và release notes ZaUI render rỗng.
- Thời hạn của access token từ `getAccessToken`; vị trí query/body và header của các API `payment-mini.zalo.me`; MAC cho `purchase`.
- Thuật toán và input của `sign` eKYC; mã hóa request eKYC.
- `createCameraContext`, `onNetworkStatusChange`, LFS có cần Zalo duyệt hay không.
- Cờ không tương tác của `zmp deploy` (mã CLI bị làm rối) → dùng `zmp deploy --help`.
- Thời gian xét duyệt quyền; số liệu rate limit Open API.
- Các điểm pháp lý cần luật sư: cách tính "ngày" trong NĐ 356 Đ.5, analytics có là dữ liệu theo dõi hành vi.

## 5b. Kiểm thử thực tế (2026-11-27)

- Clone `zmp-blank-templates` (`vite-5-typescript`) + `zmp-sdk@2.54.0` + `typescript@5.9.3`; chép kit; áp mọi khối code có ghi đường dẫn `src/...` trong kit (consent, auth, client, phone, SharePhoneButton, storage, system, layout, errors) + một trang dùng chúng → `npm run typecheck` sạch, `npm run build` 0,5MB, `zmp-check` 0 lỗi chặn / 0 cảnh báo.
- Code mẫu từng skill compile riêng với `tsc --strict`: zalo-mini-app 37/38 (1 mẫu Cocos trích docs, đã gắn `[CHƯA XÁC MINH]`), zaui-design-system 22/22, zmp-backend-security 13/13 server + 4/4 client.
- Backend: MAC Checkout, `appsecret_proof`, `x-zevent-signature` đối chiếu logic MAC Debug Tool / openssl / `zmp-openapi-nodejs`; CORS và webhook chạy thử qua HTTP.
- Hook `zmp-guard`: deny/warn/ngoài dự án (kể cả khác ổ đĩa trên Windows).
- **Chưa thử**: chạy trong app Zalo thật (Device mode), `zmp-cli` (deploy/login), một phiên Claude Code thật dùng hook/subagent.
- Chưa kiểm chứng thêm: min SDK chỉ có ở docs (không có trong type) của `scanQRCode`, bio-auth, `requestCameraPermission`, `createCameraContext`, `showOAWidget`; `zmp start` đọc `.env` ở đâu.

## 6. Quy tắc bảo trì

1. Sửa số liệu phải kèm URL nguồn + ngày đọc.
2. Nguồn cộng đồng luôn mang nhãn `[KHUYẾN NGHỊ]`.
3. Docs mâu thuẫn → ghi cả hai phía và lý do chọn.
4. Rà lại khi: `zmp-sdk`/`zmp-ui` lên minor mới · Zalo đổi chính sách kiểm duyệt · văn bản pháp luật về dữ liệu cá nhân thay đổi · tối thiểu mỗi quý.
5. Sửa skill ở `.agents/skills/` rồi `node .agents/scripts/sync-skills.mjs`; CI nên chạy `--check`.
