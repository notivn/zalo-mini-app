---
name: zmp-deploy
description: Kiểm tra an toàn trước khi deploy Zalo Mini App và hướng dẫn deploy đúng loại phiên bản (Development hay Testing) để tiết kiệm quota - build, giới hạn dung lượng, secret, cấu hình, rồi chạy zmp deploy hoặc CI/CD với zmp-developer-token. Chỉ dùng khi người dùng yêu cầu deploy / đẩy bản / phát hành; không tự deploy. Keywords - deploy, zmp deploy, release, upload version, phát hành, đẩy bản, CI/CD.
---

# Deploy an toàn

**Không chạy `zmp deploy` khi người dùng chưa xác nhận rõ trong lượt này.** Deploy tiêu quota và có thể ảnh hưởng người đang test.
Tham chiếu: `.agents/skills/zmp-release/references/publish-flow.md` (§3 vòng đời phiên bản, §4 deploy, §5 khai báo quyền) và `.agents/skills/zalo-mini-app/references/project-setup.md` (CLI, CI/CD).

## 1. Chọn loại phiên bản

| Loại | Quota | Dùng khi |
|---|---|---|
| Development | 300 lần/tháng | thử nội bộ, ghi đè bản dev |
| Testing | 60 lần/tháng | bản có thể **gửi duyệt** |

Người dùng không nói → hỏi. Gửi duyệt → phải là Testing; chạy `zmp-review-check` trước.

## 2. Kiểm tra trước deploy

```bash
npm run typecheck   # = tsc --noEmit; thiếu script/typescript → zmp-doctor §1
npm run build
node .agents/scripts/zmp-check.mjs      # 0 lỗi chặn; www/ ≤ 10MB, mỗi file ≤ 3MB
```

- [ ] `app-config.json` đúng (`app.title`, header, `selfControlLoading` ⇔ `closeLoading()`)
- [ ] Không secret trong bundle / biến `VITE_*`; `.env` không bị commit
- [ ] `VITE_API_BASE_URL` trỏ đúng môi trường (https) và thực sự được nạp (template `root: "./src"` ⇒ cần `envDir` tuyệt đối — `zmp-scaffold` §3, không dùng `".."`; kiểm bằng cách grep domain backend trong `www/`)
- [ ] `.env` có `APP_ID` = **Mini App ID** (không phải Zalo App ID)
- [ ] Không còn dữ liệu mẫu, màn hình "đang phát triển", log debug

## 3. Deploy

Thủ công (người dùng đã `zmp login`):
```bash
zmp deploy     # chọn loại phiên bản, nhập mô tả
```
`zmp deploy` hỏi tương tác (loại phiên bản, mô tả) nên shell không tương tác của agent sẽ treo → đưa lệnh cho người dùng tự chạy trong terminal. Tùy chọn không tương tác của CLI chưa được kiểm chứng đầy đủ (`publish-flow.md` §4.1) — xem `zmp deploy --help` trước khi viết script.

CI/CD chính thống: `npx zmp-developer-token deploy <MINI_APP_ID>` với access token truyền qua biến `NEW_ACCESS_TOKEN` lấy từ GitHub Secrets; không đặt biến `ZMP_TOKEN` trên runner (ghi đè `.env`) — workflow mẫu + job làm mới token: `project-setup.md` §17.

## 4. Sau deploy

Báo cáo: loại phiên bản, mô tả, kích thước build. Nhắc: bản Development/Testing **chỉ mở được bằng tài khoản Developer/Admin** (tài khoản khác thấy "Trang này không tìm thấy hoặc không hợp lệ" — `publish-flow.md` §3) và tài khoản đó bỏ qua kiểm tra quyền ⇒ trước khi gửi duyệt, đối chiếu danh sách quyền đã khai báo (`zmp-review-check` bước 3); **ngay sau publish**, mở bản Live bằng **tài khoản Zalo thường** để bắt `-1403`. Gửi duyệt và publish trong trang quản lý (`publish-flow.md` §5–7).
