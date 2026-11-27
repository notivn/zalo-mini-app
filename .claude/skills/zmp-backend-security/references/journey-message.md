# Tin nhắn hành trình (Journey Message)

Mục đích: tích hợp chương trình Tin nhắn hành trình — gửi tin OA **giá ưu đãi (0đ)** cho người dùng vừa có "tương tác có ý nghĩa" (hiện tại: thanh toán) trên Mini App. Mục mới, kit cũ chưa có.

Nguồn (tất cả cập nhật 9/11/2026):
- `/docs/MA/journeyMessage/intro`, `integration`, `send-journey-message`, `templates`, `api-reference`
- `/docs/MA/checkoutSdk/webhooks/callback` (field `oaMessageToken`), `/docs/MA/checkoutSdk/apis/updateOrderStatus` (field `interactToken`)
- `/docs/MA/api/widgets/showFunctionButtonWidget`
- `/docs/MA/intro/send-notification`
- `/docs/OA/bat-dau/xac-thuc-va-uy-quyen-cho-ung-dung-new` (OA access token)
- Type definitions `zmp-sdk@2.54.0` (`addCard`, `addVoucher`)

Kiểm chứng: 2026-11-27

---

## 1. Khái niệm

[ZALO `journeyMessage/intro`]
- Nền tảng ghi nhận **tương tác có ý nghĩa** của người dùng (VD: Thanh toán, Đặt hàng, Đặt vé…) → cấp **token gửi tin `oaMessageToken`** cho đối tác → đối tác gửi tin theo **template do Platform định nghĩa** qua OA.
- Điều kiện:
  - Mini App đã **xác thực**, đang hoạt động, đã tích hợp kỹ thuật để Platform ghi nhận tương tác.
  - OA gửi tin phải là **OA đã xác thực cho Mini App** và đủ điều kiện gửi tin.
  - Tương tác thuộc nhóm Platform hỗ trợ và được ghi nhận thành công.
  - Tin phải phục vụ trực tiếp tương tác đã phát sinh, nằm trong danh sách template của Platform.

| Token | Sinh ra ở đâu | Hiệu lực | Dùng để |
|---|---|---|---|
| `interactToken` | Client — callback `onDataReceived` của `showFunctionButtonWidget` khi user bấm nút | **60 phút** (`integration`) / "1 giờ" (`showFunctionButtonWidget`) | Chứng minh hành động thanh toán thật sự diễn ra (luồng tuỳ chỉnh) |
| `oaMessageToken` | Server Zalo trả cho backend | **15 ngày**, quota **2 tin/token/hành trình** (template 104000) | Header `oa_message_token` khi gọi API gửi tin |
| OA `access_token` | `oauth.zaloapp.com/v4/oa/access_token` | 25 giờ | Header `access_token` |

Không nhầm với: `messageToken` trả về từ `createOrder`/`purchase` ("token dùng cho tin Mini App", dùng với `sendMessage`) — khác `oaMessageToken`. [ZALO `apis/createOrder`]

## 2. Luồng tích hợp — Hành trình Thanh toán

[ZALO `journeyMessage/integration`, `api-reference`]

**Phương thức 1 — Checkout SDK tích hợp toàn diện** (ZaloPay, MoMo, VNPay, PayME):
1. Tích hợp Checkout SDK toàn diện như bình thường (`checkout-sdk.md`).
2. Platform **tự** ghi nhận tương tác khi user thanh toán thành công — không cần xử lý thêm.
3. Nhận `oaMessageToken` trong `data` của webhook **callback** (gửi tới CallbackURL, xác thực bằng PrivateKey).

**Phương thức 2 — Checkout SDK tích hợp tuỳ chỉnh**:
1. Client hiển thị **Widget Function Button** (`showFunctionButtonWidget`, SDK ≥ 2.39.0); user bấm → nhận `interactToken`.
2. Khởi tạo đơn (`purchase`), gửi `interactToken` lên backend cùng đơn.
3. Backend gọi `updateOrderStatus` kèm `interactToken` (field tuỳ chọn, **không** tham gia MAC).
4. `oaMessageToken` được cấp khi đơn ở trạng thái **Thành công** và `interactToken` còn hiệu lực; nhận qua phản hồi ("callback") của API cập nhật trạng thái đơn.

> Bảng "Return Values" của trang `updateOrderStatus` chỉ liệt kê `err`, `msg`, `error` — **không có `oaMessageToken`**, trong khi trang Journey Message nói token trả về qua API này. Vị trí chính xác của field trong phản hồi → [CHƯA XÁC MINH]; log cấu trúc phản hồi (không log giá trị token) ở sandbox để xác nhận.

```
[Client] showFunctionButtonWidget ── user bấm ──► interactToken (≤ 60')
[Client] ── POST /orders {interactToken} ──► [Backend] lưu tạm (gắn với đơn + user)
[Backend] thu tiền xong ── updateOrderStatus{appId,orderId,resultCode:1,mac,interactToken} ──► Zalo
Zalo ──► oaMessageToken ──► [Backend] lưu (mã hoá, gắn đơn, hết hạn 15 ngày)
[Backend] ── POST openapi.zalo.me/v3.0/oa/message/platformtemplate ──► user nhận tin
```

### Widget Function Button

[ZALO `api/widgets/showFunctionButtonWidget`]

| Tham số | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `id` | string | ✓ | id element chứa widget; SDK ≥ 2.52.2 cho nhiều widget/trang, mỗi widget một `id` riêng |
| `type` | `"ORDER"` | ✓ | hiện chỉ hỗ trợ `ORDER` |
| `text` | string | ✓ | **chỉ các giá trị sau mới trả `interactToken`**: `Thanh toán`, `Xác nhận và thanh toán`, `Đặt xe`, `Đặt hàng`, `Đăng ký gói` |
| `fontSize` | string | | tối thiểu 14px, mặc định `"16px"` |
| `color`, `textColor` | hex string | | mặc định `#0068FF`, `#FFFFFF` |
| `borderRadius` | string | | mặc định `"48px"` |
| `disabled` | boolean | | |
| `onDataReceived` | `(interactToken, type, context: { callAction(actionName, actionData) }) => void` | | |
| `onError` | `(error: AppError) => void` | | |

```tsx
import { useEffect } from "react";
import { showFunctionButtonWidget } from "zmp-sdk/apis";

export function PayButton({ onToken }: { onToken: (interactToken: string) => void }) {
  useEffect(() => {
    showFunctionButtonWidget({
      id: "payButton",
      type: "ORDER",
      text: "Thanh toán", // must be one of the whitelisted labels to receive interactToken
      onDataReceived: (interactToken) => onToken(interactToken),
      onError: (error) => console.error("function button error", error.code),
    });
  }, [onToken]);
  return <div id="payButton" />;
}
```

`interactToken` cũng được nhận bởi `addCard`/`addVoucher` (thêm voucher vào Ví QR) và trả `oaMessageToken` (types `zmp-sdk@2.54.0`). Docs Journey Message hiện **chỉ** công bố hành trình Thanh toán → template nào dùng được với token từ `addCard` là [CHƯA XÁC MINH].

## 3. API gửi tin

[ZALO `journeyMessage/send-journey-message`]

| Mục | Giá trị |
|---|---|
| URL | `POST https://openapi.zalo.me/v3.0/oa/message/platformtemplate` |
| Content-Type / Response | `application/json` |
| Header `access_token` | **OA access token** (ứng dụng đại diện OA gọi API) |
| Header `oa_message_token` | `oaMessageToken` |
| Body `user_id` | string — **ID người dùng theo OA** (từ API thông tin người dùng của OA, API danh sách người dùng, hoặc sự kiện người dùng) |
| Body `template_id` | string — ID predefined template |
| Body `template_data` | object — cấu trúc riêng từng template |

Phản hồi thành công:
```json
{ "data": { "message_id": "63ecf43f0df7dba892e6", "user_id": "2512523625412515" }, "error": 0, "message": "Success" }
```

| Mã lỗi | Ý nghĩa | Xử lý |
|---|---|---|
| `0` | Gửi thành công | |
| `-108` | `user_id` không hợp lệ | |
| `-118` | `user_id` không thuộc OA đang gửi | kiểm tra OA/ID theo OA |
| `-122` | Format body không hợp lệ | |
| `-124` | `access_token` không hợp lệ | refresh OA token |
| `-601` | Param không khớp template (thiếu/thừa field, thừa ký tự, sai format) | xem §4 |
| `-602` | `template_id` không khả dụng | |
| `-603` | `oa_message_token` không khả dụng | kiểm tra token/hạn 15 ngày |
| `-604` | `oa_message_token` vượt quota | dùng token khác |

```ts
// server/src/journey/send.ts
export async function sendPaymentSuccessJourney(args: {
  oaAccessToken: string; oaMessageToken: string; userIdByOA: string;
  serviceName: string; amountText: string; orderCode?: string; detailUrl: string;
}) {
  const res = await fetch("https://openapi.zalo.me/v3.0/oa/message/platformtemplate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      access_token: args.oaAccessToken,
      oa_message_token: args.oaMessageToken,
    },
    body: JSON.stringify({
      user_id: args.userIdByOA,
      template_id: "104000",
      template_data: {
        service_name: args.serviceName.slice(0, 50),
        amount_money: args.amountText.slice(0, 20),
        ...(args.orderCode ? { order_code: args.orderCode.slice(0, 30) } : {}),
        buttons: [{ title: "Xem chi tiết", url: args.detailUrl }],
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await res.json()) as { error: number; message: string; data?: { message_id: string } };
  if (body.error !== 0) throw new Error(`journey send failed ${body.error}`); // do not log tokens
  return body.data!.message_id;
}
```

## 4. Template

[ZALO `journeyMessage/templates`]

| Hành trình | Template | Quy định token |
|---|---|---|
| Thanh toán | `104000` — Thanh toán thành công | Quota **2 tin/token/hành trình**; dùng trong **15 ngày** |

Template `104000` — field:

| Tên | Field | Bắt buộc | Định dạng |
|---|---|---|---|
| Dịch vụ | `service_name` | ✓ | string ≤ 50 ký tự |
| Sản phẩm | `package_name` | | string ≤ 50 |
| Số tiền | `amount_money` | ✓ | string ≤ 20 (ví dụ `"500.000đ"`) |
| Thời gian | `time` | | Date (ví dụ docs: `"12:03 24/06/26"`) |
| Mã giao dịch | `transaction_code` | | string ≤ 30 |
| Mã đơn hàng | `order_code` | | string ≤ 30 |
| Button | `buttons` (mảng) | ✓ | `title` ∈ {`Xem chi tiết`}; `url` = link đến Mini App (vd. `https://zalo.me/s/<miniAppId>/...`) |

- Bảng field ghi tên `button`, JSON ví dụ dùng `buttons: [...]` → theo **JSON ví dụ** (`buttons`) vì đó là payload gửi thật; lỗi `-601` thì kiểm tra lại. [ZALO — mâu thuẫn nhỏ]
- Định dạng chính xác của `time` (Date) ngoài ví dụ `"HH:mm dd/MM/yy"` → [CHƯA XÁC MINH].

## 5. Quy tắc bảo mật & vận hành

- `oaMessageToken`, OA access/refresh token là **bí mật server**: lưu mã hoá, không gửi về client, không log. [KHUYẾN NGHỊ]
- Chỉ gửi tin **gắn với đúng tương tác** đã sinh token (đơn đã thanh toán thành công), đúng template của hành trình. Gửi sai mục đích vi phạm điều kiện chương trình. [ZALO]
- `interactToken` từ client chỉ là "nguyên liệu" cho `updateOrderStatus`; Zalo tự kiểm tính hợp lệ. Backend vẫn phải gắn token với đơn + user của phiên, không nhận token rời rạc. [KHUYẾN NGHỊ]
- Theo dõi quota: tối đa 2 tin/token — ví dụ "thanh toán thành công" + một cập nhật liên quan; vượt → `-604`. [ZALO]
- Lưu `message_id` + trạng thái để chống gửi trùng khi retry (idempotency theo `orderId + template_id + lần gửi`). [KHUYẾN NGHỊ]
