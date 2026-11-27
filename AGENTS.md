# AGENTS.md — Chuẩn làm Zalo Mini App cho AI agent

Hợp đồng làm việc cho mọi AI coding agent (Claude Code, Codex, Cursor, Copilot, Gemini CLI, OpenCode, Amp, Windsurf...) trên dự án Zalo Mini App. **Đọc hết trước khi viết dòng code đầu tiên.**

- Nguồn sự thật: tài liệu chính thống <https://docs.zaloplatforms.com/docs/MA> và chính sách tại <https://miniapp.zaloplatforms.com/documents/>. Khi file này mâu thuẫn với docs chính thống hoặc type của package đang cài → **docs/type thắng**, và cập nhật lại file này.
- Kiểm chứng lần cuối: **2026-11-27** với `zmp-sdk@2.54.0`, `zmp-ui@1.11.15-2`, `zmp-cli@4.0.7`, `zmp-vite-plugin@1.1.6`. Độ phủ nguồn và khoảng trống: [`.agents/SOURCES.md`](.agents/SOURCES.md).
- Chi tiết nằm trong các skill ở [`.agents/skills/`](.agents/skills/) — file này chỉ giữ luật cốt lõi và chỉ đường.

---

## 1. Ngôn ngữ & nhãn nguồn

- Trao đổi với người dùng: **tiếng Việt**. Code, tên biến/file, commit: **tiếng Anh**. Comment code: tiếng Anh, chỉ giải thích *tại sao*.
- Chuỗi hiển thị cho end-user: **tiếng Việt có dấu**, gom vào `src/i18n/` hoặc hằng số, không rải trong JSX.
- Mỗi quy tắc mang một nhãn: `[ZALO]` có trong docs/chính sách/mã nguồn chính thống · `[LUẬT]` văn bản pháp luật Việt Nam · `[DỰ ÁN]` quy ước của kit để code nhất quán · `[KHUYẾN NGHỊ]` thực hành tốt, cần kiểm chứng.
  **Chỉ `[ZALO]` mới được dùng làm căn cứ khẳng định "Zalo sẽ từ chối duyệt".**

---

## 2. Zalo Mini App là gì — mô hình runtime

- Web app (HTML/CSS/JS) chạy trong **WebView của app Zalo**, gọi native qua ZJSBridge. Origin thật: **`https://h5.zdn.vn`**, chạy trong **Secure Context**. `[ZALO]`
- Zalo đóng gói, host trên CDN và cache trong app Zalo. Trang chạy dưới đường dẫn **`/zapps/<MINI_APP_ID>/`**, mount vào **`<div id="app">`**. `[ZALO]`
- Người dùng không cài đặt; danh tính là tài khoản Zalo. User ID được mã hóa **theo Zalo App** (một Zalo App có thể chứa nhiều Mini App). `[ZALO]`
- **Browser chỉ để xem giao diện.** API native (`getAccessToken`, `getPhoneNumber`, `getLocation`, camera, `followOA`, `openShareSheet`, thanh toán...) chỉ chạy trong app Zalo thật → **Device mode** (`zmp start -D`). Ở dev, `nativeStorage` âm thầm dùng `localStorage` và `getLocation` trả token rỗng — **chạy được trên browser không chứng minh gì**. `[ZALO]`

### Giới hạn cứng `[ZALO]`

| Hạng mục | Giá trị |
|---|---|
| Kích thước mỗi phiên bản / mỗi file | **10MB / 3MB** |
| Quota deploy | **300 lần/tháng** Development · **60 lần/tháng** Testing |
| `nativeStorage` | 5MB, chỉ string, đầy thì tự xóa dữ liệu cũ nhất, **cần Zalo duyệt quyền** |
| LFS (file cục bộ) | 10MB/app, đầy → `-300` |
| `authorize()` | tối đa 3 scope/lần |
| Token `getPhoneNumber` / `getLocation` | dùng 1 lần, hết hạn nhanh (2 phút), chỉ đổi được ở server |
| Vite | `zmp-vite-plugin@1.1.6` chỉ hỗ trợ `vite ^4.2 \|\| ^5` — **không Vite 6/7** |

---

## 3. Stack chuẩn & cấu trúc thư mục

Theo template chính thống `Zalo-MiniApp/zmp-blank-templates` (nhánh `vite-5-typescript`). Người dùng muốn khác → sửa mục này trước rồi mới code.

| Thành phần | Lựa chọn |
|---|---|
| UI framework | React `^18.3` + TypeScript strict — devDependency **`typescript@^5`** (template không cài sẵn; TypeScript 7 báo `TS5108` với `moduleResolution: "node"` của template) |
| Build | Vite `^5` + `zmp-vite-plugin` (tự đặt `base: "./"`, `outDir: "www"`, target `es2015`) |
| UI kit | `zmp-ui` (ZaUI) + `zmp-ui/zaui.css`; token `zaui-tokens` |
| SDK | `zmp-sdk` (import từ `"zmp-sdk"`) |
| CSS | Tailwind 3 (+ sass nếu cần) |
| State | jotai 2 (theo template) hoặc zustand; server state: TanStack Query nếu cần. **Không Recoil** (đã bị archive) |
| CLI | `zmp-cli` (global): `login`, `init`, `start`, `start -D`, `build`, `deploy` |

```
app-config.json        # cấu hình runtime Mini App (bắt buộc, ở gốc)
zmp-cli.json           # metadata của CLI
.env                   # APP_ID, ZMP_TOKEN — KHÔNG commit (giữ .env.example)
index.html             # <div id="app">, nạp /src/app.ts
vite.config.mts        # plugins: [zaloMiniApp(), react()]
src/
  app.ts               # import CSS, createRoot(#app)
  components/layout.tsx# App > SnackbarProvider > ZMPRouter > AnimationRoutes > Route
  pages/               # mỗi file một màn hình
  components/          # UI tái sử dụng, không chứa business logic
  features/<domain>/   # nhóm theo nghiệp vụ khi app lớn
  services/zmp/        # [DỰ ÁN] NƠI DUY NHẤT import zmp-sdk (wrapper)
  services/api/        # [DỰ ÁN] gọi backend của bạn
  i18n/  static/  css/
server/                # backend riêng (nếu có) — NƠI DUY NHẤT chứa secret
www/                   # bản build (gitignore)
```

Chi tiết: `.agents/skills/zalo-mini-app/references/project-setup.md`, `references/app-config.md`.

---

## 4. Luật bắt buộc

Vi phạm luật có nhãn `[ZALO]`/`[LUẬT]` = lỗi phải sửa trước khi merge. Kiểm tra tự động: `node .agents/scripts/zmp-check.mjs` (Claude Code còn chặn ngay khi ghi file bằng hook).

1. `[ZALO]` **Không `localStorage` / `sessionStorage` / `document.cookie`** — runtime không hỗ trợ. Dùng `nativeStorage` (cần khai báo quyền); file thật dùng `LFSStorage`. `setStorage/getStorage` đã deprecated. Storage không phải nguồn sự thật.
2. `[ZALO]` **Secret chỉ ở backend**: App Secret Key, Checkout Private Key, Open API Key, khóa eKYC, khóa ký JWT. Không đặt secret vào biến `VITE_*` (bị nhúng vào bundle).
3. `[ZALO]` **Không tin danh tính/số tiền do client gửi.** Backend tự xác minh access token với `graph.zalo.me` (kèm `appsecret_proof`); giá và số tiền lấy từ DB phía server.
4. `[ZALO]` **API server-to-server không gọi từ client**: đổi token số điện thoại/vị trí, Open API, gửi thông báo, MAC thanh toán, eKYC.
5. `[ZALO]` **Chỉ gọi `https://` có domain và SSL hợp lệ** (không `http://`, không IP).
6. `[ZALO]` **CORS ở server**: trả đúng **một** origin khớp request (`https://h5.zdn.vn`; thêm localhost khi dev), xử lý cả preflight `OPTIONS`, cho phép header `Authorization`. Không `*`. CORS không thay thế xác thực.
7. `[ZALO]` **Xác thực qua header** `Authorization: Bearer <token>` — không cookie, không `credentials: "include"`.
8. `[ZALO]` **Ảnh cục bộ phải `import`** (`import img from "@/static/a.png"`), không dùng đường dẫn chuỗi.
9. `[ZALO]` **Mở web ngoài bằng `openWebview()`**, không `window.open` / `target="_blank"`. Không dẫn người dùng ra ngoài Zalo, trừ trang chính sách/điều khoản.
10. `[ZALO]` **Xin quyền đúng ngữ cảnh**, ngay trước hành động cần quyền, sau màn hình giải thích; không xin quyền / ép đăng nhập khi vừa mở app; bị từ chối vẫn dùng được ở mức suy giảm (§6).
11. `[ZALO]` **API mới phải có đường lùi**: `zmp-sdk` đang cài ≥ `@minimumVersion` của API; lúc chạy bắt `-1404` (Zalo quá cũ) → fallback / `requestUpdateZalo()`; LFS → `isSupportLFS()`. **Không** dùng `getSystemInfo().apiVersion` để feature-detect — đó là hằng số phiên bản SDK đóng gói trong bundle (mã nguồn `zmp-sdk`), không phản ánh app Zalo của người dùng.
12. `[ZALO]` **Không log PII/secret**: access token, số điện thoại, tọa độ, dữ liệu eKYC, MAC, `appsecret_proof` — kể cả `console.log`, log server, analytics.
13. `[DỰ ÁN]` **`zmp-sdk` chỉ import trong `src/services/zmp/`**; page/component không gọi `fetch` trực tiếp mà qua `src/services/api/`.
14. `[DỰ ÁN]` **Mọi lời gọi SDK có `try/catch`** và xử lý mã lỗi thật của API đó — tối thiểu `-1403` (thiếu Zalo duyệt), `-201/-202/-2002` (user từ chối), `-1404` (Zalo cũ) + nhánh chung. Không để lỗi làm trắng màn hình.
15. `[DỰ ÁN]` **Không thêm dependency khi chưa hỏi** — nêu số KB thêm vào bundle (giới hạn 10MB).
16. `[DỰ ÁN]` **Không bịa** API, tham số, min SDK, giới hạn, mã lỗi, endpoint. Không tìm thấy → nói "không có trong tài liệu" và đề xuất cách kiểm chứng.

---

## 5. Xác thực & dữ liệu người dùng — luồng chuẩn

```
[Mini App] getAccessToken() ──► [Backend] GET https://graph.zalo.me/v2.0/me
                                   headers: access_token, appsecret_proof = hex(HMAC_SHA256(appSecret, accessToken))
                                   → id (danh tính thật duy nhất) → phát session token của hệ thống bạn
[Mini App] getPhoneNumber()/getLocation() → { token } ──► [Backend] GET https://graph.zalo.me/v2.0/me/info
                                   headers: access_token, code = token, secret_key = appSecret
```

- Định danh không cần xin quyền: `getUserID()` / `getAccessToken()`. Chỉ xin tên/avatar/số điện thoại/vị trí khi tính năng thật sự cần.
- `119` = token đã dùng → xin token mới, không retry token cũ.
- Dữ liệu nhận từ Zalo phải được **xử lý và lưu trữ tại Việt Nam** (Điều khoản sử dụng). `[ZALO]`
- Thanh toán: có hiển thị giá + luồng mua → **bắt buộc Checkout SDK** (hoặc ẩn giá, dùng "Liên hệ"). MAC chỉ tính ở server; chỉ tin callback đã xác minh `mac`/`overallMac` hoặc `getOrderStatus`; Zalo **không gọi lại** callback khi bạn trả lỗi → cần job đối soát. `[ZALO]`

Chi tiết + code: skill `zmp-backend-security` (`auth-flow.md`, `checkout-sdk.md`, `open-api-webhook.md`, `journey-message.md`, `ekyc.md`, `security-rules.md`).

---

## 6. Quyền — ba tầng độc lập

| Tầng | Cơ chế | Thiếu thì | Sửa bằng |
|---|---|---|---|
| A. Zalo duyệt trước | Khai báo ở trang quản lý Mini App, kèm lý do + ảnh; xét cùng vòng duyệt phiên bản | `-1403` | Console, **không sửa được bằng code** |
| B. Scope runtime | `getSetting()` rồi `authorize({ scopes })` (`scope.userInfo`, `scope.userPhonenumber`, `scope.userLocation`) | `-201` / `-202` / `-2002`, `-1401` | UX consent |
| C. Quyền hệ điều hành | `requestCameraPermission()`... | tùy API | UX |

**API cần Zalo duyệt trước** (hợp nhất bảng quyền, trang lỗi thường gặp và type `@requirePermission`): `getPhoneNumber`, `getLocation`, `openMediaPicker`, `requestCameraPermission`, `scanQRCode`, `keepScreen`, `vibrate`, `getNetworkType`, `createShortcut`, `saveImageToGallery`, `nativeStorage.*`; theo type còn có `saveVideoToGallery`, `downloadFile`. Danh sách đầy đủ + nguồn: `.agents/skills/zalo-mini-app/references/permissions.md` §4.

> **Bẫy số 1:** tài khoản **Developer/Admin bỏ qua mọi kiểm tra quyền**. Dev test thấy chạy, user thật gặp `-1403`. ⇒ Bản Development/Testing chỉ mở được bằng tài khoản Developer/Admin, nên **không thể** dựa vào test để phát hiện thiếu quyền: phải **đối chiếu danh sách API cần duyệt với danh sách quyền đã khai báo** và khai báo **trong cùng lần gửi bản Testing** chứa tính năng; rồi **test lại bằng tài khoản Zalo thường ngay sau khi publish** bản Live.

---

## 7. UI/UX — ZaUI & tiêu chí duyệt

- Dùng `zmp-ui`; `import "zmp-ui/zaui.css"` trước Tailwind/CSS riêng. Khung: `App > SnackbarProvider > ZMPRouter > AnimationRoutes > Route`; điều hướng bằng `useNavigate` của `zmp-ui`. `[ZALO]`
- Tên theo **package**, không theo trang docs: `Sheet.Actions` (không phải `Sheet.Action`), `Select.OtpGroup`. Overlay là controlled (cập nhật `visible` trong `onClose`). `[ZALO .d.ts]`
- Tiêu chí duyệt UI `[ZALO censorship-overview]`: vùng chạm ≥ **44×44pt** · tối đa **một** hành động chính mỗi màn hình · bottom navigation ≤ **4** tab · xử lý > **300ms** phải có loading · **không đặt gì dưới menu cố định góc trên bên phải** của Zalo.
- Chuẩn thiết kế `[ZALO zaui/overlay/Modal]`: modal chồng ≤ 2 lớp, cao ≤ 80% màn hình.
- Loading: prop `loading` của `List` **không vẽ gì** (chỉ thêm class, `zaui.css` không có style) → dùng `Spinner` hoặc skeleton tự dựng. `[ZALO mã nguồn zmp-ui]`
- `Header` của zmp-ui là fixed (44px + safe-area-top) — tự chừa padding cho nội dung. Ẩn action bar/status bar → dùng `var(--zaui-safe-area-inset-top|bottom)`.
- Splash mặc định không đổi được; `selfControlLoading: true` ⇒ bắt buộc gọi `closeLoading()`.
- Mọi màn hình có dữ liệu có đủ **loading / empty / error / offline**. Không dùng `alert/confirm/prompt`.
- **Mọi trang có thể là trang đầu tiên** (QR, deep link `https://zalo.me/s/<MINI_APP_ID>/...`, chia sẻ, shortcut, OA menu): trang tự nạp dữ liệu, đọc tham số bằng `getRouteParams()`.

Chi tiết: skill `zaui-design-system` (`components.md`, `tokens.md`, `design-guidelines.md`).

---

## 8. Kiểm duyệt & pháp lý

- Gửi duyệt cần **xác thực doanh nghiệp (KYB)** xong trước; Zalo công bố thời gian duyệt 3 ngày làm việc. `[ZALO]`
- Chính sách kiểm duyệt `[ZALO]`: không đăng nhập Google/Facebook...; không link ra ngoài; không xin quyền/ép đăng nhập lúc mở app; app hoàn thiện (không màn hình trống, dữ liệu mẫu, "đang phát triển"); hiển thị thông tin doanh nghiệp, số phiên bản, kênh khiếu nại; ngành hàng hạn chế có điều kiện riêng.
- Dữ liệu cá nhân `[LUẬT]`: **Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15** + **Nghị định 356/2025/NĐ-CP** (Nghị định 13/2023 đã hết hiệu lực từ 01/01/2026 — một số trang docs Zalo vẫn còn trích dẫn cũ) + mức phạt tại **Nghị định 330/2026/NĐ-CP**. Vị trí, ảnh giấy tờ, sinh trắc học là dữ liệu nhạy cảm. Cần: thông báo + đồng ý rõ ràng, tối thiểu hóa, chính sách quyền riêng tư khớp dữ liệu thực thu, cơ chế xóa theo yêu cầu (sự kiện `user.revoke.consent`).

Chi tiết: skill `zmp-release` (`review-checklist.md`, `publish-flow.md`, `pdpd-compliance.md`). Nội dung pháp lý là tham khảo, không thay tư vấn luật sư.

---

## 9. Vòng đời phát triển

```bash
npm install -g zmp-cli
zmp login              # quét QR bằng Zalo (tài khoản Admin/Developer)
zmp init               # tạo dự án từ template, hoặc "deploy only" cho web app có sẵn
zmp start              # xem giao diện trên browser (= npm run start của template)
zmp start -D           # Device mode: chạy trong app Zalo thật (bắt buộc để test API native)
npm run typecheck      # "typecheck": "tsc --noEmit" — skill zmp-scaffold thêm script này
npm run build          # → www/
zmp deploy             # Development (ghi đè) hoặc Testing (đánh số, gửi duyệt được)
```

- Template chỉ có script `login`, `start`, `build`, `deploy` — **không có `dev`, `typecheck`, `lint`**. `npm run deploy`/`npm run login` chính là `zmp deploy`/`zmp login`.
- Không chạy `npx tsc` khi chưa cài `typescript` — npx sẽ tải nhầm package `tsc` (không phải TypeScript).

- CI/CD chính thống: `npx zmp-developer-token deploy <MINI_APP_ID>`; secret để trong CI secrets.
- Debug bản Live: `https://zalo.me/s/<MINI_APP_ID>/?zDebug=true`.
- Phát hành: KYB → deploy Testing → khai báo quyền → gửi duyệt → được duyệt → publish.
- **Agent không tự chạy `zmp deploy` / `zmp login` (kể cả qua `npm run deploy`/`npm run login`)** khi người dùng chưa yêu cầu rõ.

---

## 10. Bộ kit trong repo này

| Thành phần | Đường dẫn | Ghi chú |
|---|---|---|
| Skill tra cứu (chuẩn Agent Skills) | `.agents/skills/{zalo-mini-app, zaui-design-system, zmp-backend-security, zmp-release}/` | `SKILL.md` + `references/` |
| Skill quy trình | `.agents/skills/zmp-{scaffold,doctor,feature,screen,api,permission,security-audit,perf-audit,review-check,deploy}/` | gọi bằng `/tên-skill` nếu công cụ hỗ trợ |
| Bản sao cho Claude Code | `.claude/skills/` | sinh bằng `node .agents/scripts/sync-skills.mjs` — **không sửa trực tiếp** |
| Vai trò chuyên trách | `.claude/agents/*.md` | Claude Code dùng làm subagent; agent khác đọc file để làm theo |
| Luật theo phạm vi file | `.claude/rules/*.md` | xem bảng dưới |
| Kiểm tra tự động | `.agents/scripts/zmp-check.mjs` | chạy được ở mọi agent và CI; exit 1 khi có lỗi chặn |

**Trước khi sửa file, đọc luật tương ứng** (Claude Code tự nạp; agent khác hãy tự mở):

| Khi sửa | Đọc |
|---|---|
| `src/services/**` | `.claude/rules/zmp-sdk-layer.md` |
| `src/**/*.tsx`, `*.css`, `*.scss` | `.claude/rules/ui-react.md` |
| `server/**`, `backend/**`, `functions/**`, `api/**` | `.claude/rules/backend.md` |
| `app-config.json`, `vite.config.*`, `index.html`, `package.json`, `tsconfig*`, workflow CI | `.claude/rules/build-config.md` |

**Chọn skill theo việc:** tạo dự án → `zmp-scaffold` · làm tính năng → `zmp-feature` · thêm màn hình → `zmp-screen` · dùng API Zalo → `zmp-api` · xin quyền → `zmp-permission` · backend/thanh toán → skill `zmp-backend-security` · trước khi gửi duyệt → `zmp-review-check` · deploy → `zmp-deploy` · dự án lạ/lỗi lạ → `zmp-doctor`.

---

## 11. Định nghĩa "xong"

- [ ] `npm run typecheck` (`tsc --noEmit`, TypeScript 5) sạch; lint/test của dự án (nếu có) qua.
- [ ] `node .agents/scripts/zmp-check.mjs` không có lỗi chặn.
- [ ] `npm run build` thành công, `www/` ≤ 10MB, không file nào > 3MB.
- [ ] Mọi lời gọi `zmp-sdk` có `try/catch` + xử lý mã lỗi; API mới có feature-detect.
- [ ] Màn hình có đủ loading / empty / error / offline.
- [ ] API cần Zalo duyệt đã được liệt kê cho người dùng khai báo.
- [ ] Đụng xác thực / thanh toán / dữ liệu cá nhân → đã chạy `zmp-security-audit`.
- [ ] Báo cáo ghi rõ **phần nào phải test trong app Zalo thật** (Device mode / bản Testing bằng tài khoản Developer/Admin) và **phần nào phải kiểm lại bằng tài khoản Zalo thường sau khi publish** (quyền, `-1403`) — không bao giờ báo "đã test" cho thứ chỉ chạy được trong app Zalo.

---

## 12. Khi không chắc

Thứ tự tin cậy:
1. Type definitions trong `node_modules/zmp-sdk`, `node_modules/zmp-ui` của phiên bản đang cài (JSDoc có `@minimumVersion`, `@zaloOnly`, `@requirePermission`, `@deprecated`).
2. Docs chính thống `docs.zaloplatforms.com/docs/MA` và chính sách `miniapp.zaloplatforms.com/documents`.
3. Template chính thống `github.com/Zalo-MiniApp`.
4. Skill trong `.agents/skills/` và file này.

Docs mâu thuẫn với nhau → ghi cả hai phía, chọn hướng an toàn hơn và nói rõ vì sao. Thông tin thiếu luôn tốt hơn thông tin bịa.
