# Checkout SDK — thanh toán end-to-end

Mục đích: tích hợp thanh toán qua Checkout SDK an toàn: cấu hình, API client, công thức MAC (đã đối chiếu với mã nguồn công cụ MAC Debug chính thức), API server-to-server, webhook, hoàn tiền, sandbox, mã lỗi.

Nguồn (tất cả "Cập nhật lần cuối: 9/11/2026"):
- `/docs/MA/checkoutSdk/intro`, `changelog`, `method`, `errorcodes`, `macdebugtools`
- `/docs/MA/checkoutSdk/apis/{createOrder,purchase,selectPaymentMethod,checkTransaction,getOrderStatus,updateOrderStatus,createRefund,getRefundStatus}`
- `/docs/MA/checkoutSdk/integration-process/overview/{setting,order,maResult,serverResult}`
- `/docs/MA/checkoutSdk/integration-process/custom/{setting,selectMethod,order,serverResult,bank-transfer}`
- `/docs/MA/checkoutSdk/webhooks/{callback,notify,VNPayIPNProcessingNotification}`
- `/docs/MA/intro/getting-started/frequently-solved-issues`
- Mã nguồn công cụ MAC Debug trên docs.zaloplatforms.com (chunk JS của trang `macdebugtools`, đọc ngày 2026-11-27)
- Type definitions `zmp-sdk@2.54.0`

Kiểm chứng: 2026-11-27

---

## 1. Bắt buộc & hai mô hình tích hợp

[ZALO `checkoutSdk/intro`] Mọi Mini App có tính năng thanh toán **phải** tích hợp Checkout SDK: mọi phương thức phải khai báo trên hệ thống, mọi giao dịch phải được người dùng xác nhận và hệ thống ghi nhận. Vi phạm bị xử lý theo chính sách.

| | Tích hợp toàn diện (Overview) | Tích hợp tuỳ chỉnh (Custom) |
|---|---|---|
| Ai xử lý giao dịch | Nền tảng làm trung gian với Payment Provider | Đối tác tự xử lý, chỉ khai báo kết quả |
| Điều kiện | Mini App có tính năng thanh toán | **Chỉ một số đối tác, cần nền tảng kiểm duyệt** |
| Khai báo | Phương thức + Secret Key của Provider | Phương thức (không cần Secret Key Provider) |
| API client | `createOrder` | `selectPaymentMethod` → `purchase` |
| Kết quả về server | webhook `callback` (ZaloPay/MoMo/VNPay/PayME), `notify` (COD/Bank) | Đối tác gọi `updateOrderStatus` |

```
TOÀN DIỆN
Client ── POST /orders ──► Backend: tạo đơn (DB), tính mac ──► trả {amount,desc,item,extradata,method,mac}
Client ── CheckoutSDK.createOrder(params nguyên văn) ──► Zalo hiển thị trang thanh toán
Zalo ── callback (mac + overallMac) ──► Backend: verify → đối chiếu amount → idempotent → cập nhật đơn
Client ◄─ PaymentDone → checkTransaction → CHỈ cập nhật UI, sau đó hỏi backend trạng thái đơn
Backend ── (20 phút không có callback) getOrderStatus ──► đối soát

TUỲ CHỈNH
Client ── selectPaymentMethod ──► người dùng chọn ──► purchase ──► (nền tảng hỏi xác nhận) ──► orderId
Đối tác tự thu tiền ──► Backend ── updateOrderStatus(mac) ──► Zalo
```

## 2. Cấu hình (trang quản lý Mini App → Checkout SDK → Cấu hình chung)

[ZALO `overview/setting`, `custom/setting`]

| Mục | Ý nghĩa |
|---|---|
| Callback URL | nhận callback từ Checkout SDK Server khi trừ tiền user thành công |
| Private key | dùng tạo/kiểm thông tin chứng thực (MAC) — **bí mật server** |
| Security Method | mặc định `HmacSHA256` |
| App Status | mặc định `ACTIVE` |

Theo phương thức (toàn diện): ZaloPay (Merchant App ID, Key 1 = Mac key, Key 2 = Callback key, Redirect Path) · MoMo (Partner Code, Access Key, Secret Key, Public Key RSA, Redirect Path) · VNPay (`vnp_TmnCode`, `vnp_Version`, `vnp_HashSecret`, Redirect Path; sandbox có thêm IPN Processing Notification Url) · PayME (Merchant ID, `X-Api-Client`, Secret Key, Redirect Path) · COD (Notify Url, Redirect Path) · Chuyển khoản ngân hàng (Notify Url, ngân hàng, số TK, tên TK, nội dung CK) · Phương thức riêng (mã, tên, logo, sandbox/production).

- VNPay IPN phải trỏ về `https://payment-mini.zalo.me/api/transaction/{Mini-App-ID}/vnp-ipn`. [ZALO]
- Mỗi Mini App chỉ có **một** cấu hình Chuyển khoản ngân hàng; đổi loại hình tích hợp thì cấu hình mới thay cấu hình cũ sau khi lưu. [ZALO]
- Partner Open API có `sandboxCallbackUrl` tách riêng với `callbackUrl` (`openApis/partner/apis/paymentChannel`) → callback sandbox có thể đi URL khác. [ZALO]

## 3. Mã phương thức

[ZALO `checkoutSdk/method`] `ZALOPAY` · `MOMO` · `VNPAY` · `ATM` (ZaloPay ATM) · `CC` (ZaloPay CC) · `COD` · `BANK` · `PAYME_CC` · `PAYME_ATM`; mỗi mã có bản `_SANDBOX`. **Phương thức SANDBOX chỉ hiển thị với Administrator/Developer hoặc người dùng thử nghiệm.**

## 4. Công thức MAC — bảng tra (đã kiểm chứng)

Tất cả: `mac = hex(HMAC_SHA256(key = privateKey, message = dataString))`, chữ thường. **Chỉ tính ở Merchant Server.** [ZALO; định dạng hex chữ thường xác nhận từ mã nguồn MAC Debug Tool dùng `CryptoJS.HmacSHA256(message, key).toString()`]

| API / webhook | `dataString` | Nguồn |
|---|---|---|
| `createOrder` | sort **mọi key** của params (trừ `mac`, `success`, `fail`) A→Z; value là object/array → `JSON.stringify`; nối `key=value` bằng `&`. Ví dụ: `amount=50000&desc=...&extradata={...}&item=[{...}]&method={...}` | [ZALO `apis/createOrder` + MAC Debug Tool] |
| `getOrderStatus` | `appId={appId}&orderId={orderId}&privateKey={privateKey}` | [ZALO] |
| `getOrderStatus` theo `transId` | `appId={appId}&transId={transId}&privateKey={privateKey}` | [ZALO — chỉ có trong MAC Debug Tool, trang API không liệt kê tham số `transId` → CHƯA XÁC MINH khi gọi thật] |
| `updateOrderStatus` | `appId={appId}&orderId={orderId}&resultCode={resultCode}&privateKey={privateKey}` | [ZALO] |
| `createRefund` | `appId={appId}&transId={transId}&amount={amount}&description={description}&privateKey={privateKey}` | [ZALO] |
| `getRefundStatus` | `appId={appId}&refundId={refundId}&privateKey={privateKey}` | [ZALO] |
| webhook `notify` | `appId={appId}&orderId={orderId}&method={method}` | [ZALO] |
| webhook `callback` → `mac` | `appId={appId}&amount={amount}&description={description}&orderId={orderId}&message={message}&resultCode={resultCode}&transId={transId}` (thứ tự **cố định**, không phải A→Z) | [ZALO `webhooks/callback`] |
| webhook `callback` → `overallMac` | sort **mọi key có trong `data`** A→Z, nối `key=value` bằng `&` | [ZALO + MAC Debug Tool] |

Lưu ý quan trọng:
- `privateKey` vừa là **key HMAC**, vừa nằm **trong chuỗi** với các API server-to-server (`getOrderStatus`, `updateOrderStatus`, `createRefund`, `getRefundStatus`) — nhưng **không** nằm trong chuỗi của `createOrder`, `notify`, `callback`. [ZALO]
- `createOrder`: `extradata` và `method` **phải là JSON String** cả khi tính MAC lẫn khi truyền vào API; `item` được stringify khi tính MAC. Cần ZMP SDK ≥ 2.37.3 để truyền `mac`; **từ 2.45.0 bắt buộc có `mac`**, thiếu → Checkout SDK không xử lý. [ZALO `apis/createOrder`, `changelog` 2025-04-24]
- MAC Debug Tool dùng schema `passthrough` → **mọi key thêm vào params đều tham gia MAC**. Chỉ tính MAC trên đúng tập key bạn sẽ gửi. [ZALO MAC Debug Tool]
- Backend không phải Node: `JSON.stringify` của JS sinh JSON **không khoảng trắng, không escape Unicode, giữ thứ tự key**. Python `json.dumps` mặc định thêm `", "`/`": "` và escape `\uXXXX` → MAC lệch. Dùng `separators=(",", ":")`, `ensure_ascii=False`. [KHUYẾN NGHỊ — suy ra từ thuật toán]
- Cách an toàn nhất: backend dựng **toàn bộ** params, tính MAC, trả về; client truyền **nguyên văn** vào `createOrder`, không sửa/thêm field. [KHUYẾN NGHỊ]
- Debug: trang `checkoutSdk/macdebugtools` có các API `createOrder`, `notify`, `callback | overallMac`, `getOrderStatus`, `updateOrderStatus`; hiện cả chuỗi dùng để ký. Lỗi `-2101` = MAC sai hoặc dùng PrivateKey của Mini App khác. [ZALO]

```ts
// server/src/checkout/mac.ts
import { createHmac, timingSafeEqual } from "node:crypto";

const PRIVATE_KEY = process.env.CHECKOUT_PRIVATE_KEY!;

export const hmac = (data: string, key = PRIVATE_KEY) =>
  createHmac("sha256", key).update(data, "utf8").digest("hex");

/** createOrder MAC and callback overallMac: sorted keys, objects JSON-stringified. */
export function sortedKv(obj: Record<string, unknown>): string {
  return Object.keys(obj)
    .filter((k) => obj[k] !== undefined) // JSON transport drops undefined keys; keep MAC in sync
    .sort()
    .map((k) => `${k}=${typeof obj[k] === "object" && obj[k] !== null ? JSON.stringify(obj[k]) : obj[k]}`)
    .join("&");
}

export function safeEqualHex(a: string, b: unknown): boolean {
  if (typeof b !== "string") return false;
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  // compare BYTE lengths: timingSafeEqual throws on unequal lengths (e.g. multibyte input)
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}
```

## 5. API phía client (`zmp-sdk/apis`)

### 5.1 `CheckoutSDK.createOrder` (toàn diện)

| Tham số | Kiểu | Bắt buộc | Ghi chú [ZALO] |
|---|---|---|---|
| `amount` | number | ✓ | số tiền |
| `item` | `Array<Record<string, any>>` | ✓ | thông tin item |
| `desc` | string | ✓ | mô tả giao dịch |
| `extradata` | JSON String | | chuyển tiếp cho Provider: ZaloPay qua `embedData`; MoMo qua `extraData` (riêng `storeName`, `storeId`, `orderGroupId` gửi thẳng vào field cùng tên) |
| `method` | JSON String `{"id","isCustom"}` | | chỉ hiển thị **một** phương thức, người dùng không đổi được |
| `mac` | string | ✓ | tính ở Merchant Server; **không bao giờ lưu PrivateKey trong Mini App** |

Trả về: `{ orderId, messageToken? }` (`messageToken` = token dùng cho "tin Mini App"; types 2.54.0 còn có `transId?`). Schema tham số trong types còn khai báo `payload?` không có trong docs → không dùng (nếu truyền, nó cũng phải nằm trong chuỗi MAC). [ZALO + types]

```ts
// client
import { CheckoutSDK } from "zmp-sdk/apis";

export async function payOrder(apiBase: string, jwt: string, cartId: string) {
  // Backend computes amount from its own DB, builds params and mac
  const res = await fetch(`${apiBase}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ cartId }),
  });
  const { checkoutParams } = (await res.json()) as {
    checkoutParams: { amount: number; desc: string; item: Record<string, unknown>[]; extradata?: string; method?: string; mac: string };
  };
  const { orderId } = await CheckoutSDK.createOrder(checkoutParams); // pass verbatim
  return orderId;
}
```

```ts
// server: build createOrder params
export function buildCreateOrderParams(order: { id: string; amount: number; items: { id: string; amount: number }[] }) {
  const params: Record<string, unknown> = {
    amount: order.amount,                                   // from DB, never from client
    desc: `Thanh toan don ${order.id}`,
    item: order.items.map((i) => ({ id: i.id, amount: i.amount })),
    extradata: JSON.stringify({ myOrderId: order.id }),     // JSON string
    method: JSON.stringify({ id: "ZALOPAY_SANDBOX", isCustom: false }), // optional, JSON string
  };
  return { ...params, mac: hmac(sortedKv(params)) };
}
```

### 5.2 `purchase` (tuỳ chỉnh) và `selectPaymentMethod`

- `purchase({ amount, desc, method })` → `{ orderId, messageToken }`. Nền tảng hiện màn xác nhận với người dùng trước khi trả về. [ZALO `apis/purchase`, `custom/order`]
- Types 2.54.0 có thêm `mac?` và `transId?` cho `purchase`; công thức MAC của `purchase` **Không có trong tài liệu** → [CHƯA XÁC MINH], hỏi hỗ trợ Zalo nếu bị yêu cầu.
- `selectPaymentMethod({ channels: [{ method, subMethod?, subInfo? }], selectedMethod? })` → `{ method, isCustom, logo, displayName, subMethod }`. Chỉ hiển thị được phương thức **đã khai báo**. [ZALO]

### 5.3 Nhận kết quả trên Mini App — chỉ để điều hướng UI

[ZALO `overview/maResult`, `changelog`]
- ZMP SDK ≥ **2.45.0**: nghe `events.on(EventName.PaymentDone, ...)` (giá trị `"action.payment.done"`), rồi `CheckoutSDK.checkTransaction({ data })`. Khi có listener `PaymentDone`, Checkout SDK **bỏ qua Redirect Path**.
- `checkTransaction` → `{ err, msg, orderId, transId, resultCode, transTime, createdAt, method, isCustom, path? }` (types). `resultCode`: `1` thành công · `0` đang xử lý (gọi lại) · `-1` thất bại · `-2` user thoát không chọn phương thức. Gọi trên đơn của người khác → `-2001`.
- SDK < 2.45.0 hoặc không nghe `PaymentDone`: `OpenApp` (SDK ≥ 2.25.3, kiểm tra `path` chứa Redirect Path), `PaymentClose` (SDK ≥ 2.36.0, `resultCode` 0/1/-1, có `zmpOrderId`), `OnDataCallback` với `eventType` `"PAY_BY_BANK"` (data `{ appTransID }`) hoặc `"PAY_BY_CUSTOM_METHOD"` (data `{ method, orderId }`).
- Docs nhấn mạnh: bước này **chỉ** điều hướng UI; hoàn tất giao dịch phải xử lý ở server qua webhook.

```tsx
import { useEffect } from "react";
import { events, EventName, CheckoutSDK } from "zmp-sdk/apis";

export function usePaymentDone(onResult: (orderId: string) => void) {
  useEffect(() => {
    // payload of PaymentDone is passed verbatim to checkTransaction (type from zmp-sdk 2.54.0)
    const handler = async (data: Parameters<typeof CheckoutSDK.checkTransaction>[0]["data"]) => {
      try {
        const rs = await CheckoutSDK.checkTransaction({ data });
        onResult(rs.orderId); // then ask YOUR backend for the authoritative order status
      } catch (e) {
        console.error("checkTransaction failed", (e as { code?: number }).code);
      }
    };
    events.on(EventName.PaymentDone, handler);
    return () => { events.off(EventName.PaymentDone, handler); };
  }, [onResult]);
}
```

### 5.4 Chuyển khoản ngân hàng — Checkout Popup (Beta)

[ZALO `custom/bank-transfer`] Beta, dự kiến đến **hết 03/2027**. Dành cho đối tác tự tạo **QR động VietQR** cho từng đơn (loại hình Tích hợp tuỳ chỉnh).
- `Payment.openCheckoutPopup({ amount, orderDescription?, qrContent, method? })` (`method`: `"BANK"` | `"BANK_SANDBOX"`). Kết quả `status: "pay"` (kèm `orderId` nếu truyền `method` và cấu hình tài khoản động) hoặc `"close"`.
- Yêu cầu Zalo iOS ≥ 674, Android ≥ 25081840; luôn bắt lỗi `-1404` (phiên bản Zalo chưa hỗ trợ) và có phương án thay thế.
- Popup **không** cập nhật trạng thái: backend phải gọi `updateOrderStatus` qua endpoint `.../purchase-payment` với `orderId` từ popup.
- Types 2.54.0 khai báo kiểu `CheckoutPopupOpenParams` lệch docs (`merchantLogo`, `merchantName`, `orderDesscription`) nhưng schema runtime (zod) khớp docs → theo docs.

## 6. API server-to-server

[ZALO] "Không được tích hợp sẵn trong Payment SDK" → backend tự gọi HTTP. Cần PrivateKey ⇒ **cấm gọi từ client** (FAQ: lỗ hổng bảo mật + bị CORS/IP chặn).

| API | Method + URL | Tham số | Phản hồi |
|---|---|---|---|
| `getOrderStatus` | `GET https://payment-mini.zalo.me/api/transaction/get-status` | `orderId`, `appId`, `mac` | `transId`, `method`, `returnCode` (`0` đang thực hiện · `1` thành công · `-1` thất bại), `returnMessage`, `isProcessing`, `amount`, `transTime`, `merchantTransId`, `extradata` (đã `encodeURIComponent`) |
| `updateOrderStatus` | `POST https://payment-mini.zalo.me/api/transaction/{Mini-App-ID}/cod-callback-payment` (COD) · `/bank-callback-payment` (chuyển khoản) · `/custom-callback-payment` (phương thức riêng) · `/purchase-payment` (đơn tạo bằng `purchase`/Checkout Popup) | `appId`, `orderId`, `resultCode` (`1` thành công · `0` đã hoàn tiền · `-1` thất bại), `mac`, `interactToken?` (Journey Message, không tham gia MAC) | `{ err, msg, error }` — `err` 0 là thành công; `error` chỉ để tương thích |
| `createRefund` | `POST https://payment-mini.zalo.me/api/refund/create` | `appId`, `transId`, `amount` (long), `description?`, `mac` | `refundId`, `returnCode` (`1` thành công · `< 1` thất bại, làm lại · `> 1` đang hoàn → poll `getRefundStatus`), `returnMessage` |
| `getRefundStatus` | `GET https://payment-mini.zalo.me/api/refund` | `appId`, `refundId`, `mac` | `returnCode` (`1` thành công · khác: không thành công), `returnMessage` |

- Vị trí tham số (query string hay body JSON) và header (`Content-Type`) **Không có trong tài liệu**: bảng "Headers" trên các trang API để trống. Thông lệ: GET → query string; POST → body JSON. [CHƯA XÁC MINH — kiểm tra bằng sandbox; lỗi `-2102` = body không phải JSON]
- `createRefund`: chỉ ZaloPay hoặc MoMo; hoàn toàn phần hoặc một phần; theo quy tắc hoàn tiền của Provider. [ZALO]
- `createRefund` khi không có `description`: chuỗi MAC vẫn chứa `description=` (rỗng) → [CHƯA XÁC MINH], luôn truyền `description` để tránh mơ hồ. [KHUYẾN NGHỊ]
- `updateOrderStatus` sai endpoint so với phương thức của đơn → `-2001`. [ZALO `errorcodes`]
- **Mâu thuẫn tài liệu** về mã "đã hoàn tiền": trang `updateOrderStatus` và `bank-transfer` ghi `0`; trang `errorcodes` (`-2105`) ghi giá trị hợp lệ là `-1`, `1`, `2` (đã hoàn tiền). Kit theo **`0`** (2 trang đặc tả API thống nhất); nếu nhận `-2105` khi gửi `0`, thử `2` trên sandbox và báo Zalo. [ZALO — mâu thuẫn]

```ts
// server: getOrderStatus (reconciliation)
export async function getOrderStatus(appId: string, orderId: string) {
  const mac = hmac(`appId=${appId}&orderId=${orderId}&privateKey=${PRIVATE_KEY}`);
  const url = new URL("https://payment-mini.zalo.me/api/transaction/get-status");
  url.search = new URLSearchParams({ appId, orderId, mac }).toString();
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  return res.json() as Promise<{ returnCode: number; isProcessing: boolean; amount: number; transId: string; method: string }>;
}

// server: updateOrderStatus (COD / bank / custom / purchase)
export async function updateOrderStatus(
  appId: string, orderId: string, resultCode: 1 | 0 | -1,
  kind: "cod" | "bank" | "custom" | "purchase", interactToken?: string,
) {
  const path = kind === "purchase" ? "purchase-payment" : `${kind}-callback-payment`;
  const mac = hmac(`appId=${appId}&orderId=${orderId}&resultCode=${resultCode}&privateKey=${PRIVATE_KEY}`);
  const res = await fetch(`https://payment-mini.zalo.me/api/transaction/${appId}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ appId, orderId, resultCode, mac, ...(interactToken ? { interactToken } : {}) }),
    signal: AbortSignal.timeout(10_000),
  });
  return res.json() as Promise<{ err: number; msg: string }>;
}
```

## 7. Webhook

### 7.1 `callback` — ZaloPay / MoMo / VNPay / PayME (toàn diện)

[ZALO `webhooks/callback`]
- Gọi **khi và chỉ khi** hoàn tất thanh toán, `POST` tới Callback URL. Sau **20 phút** chưa nhận → gọi `getOrderStatus`.
- **Whitelist IP Checkout SDK Server: `118.102.2.29`, `49.213.78.2`.**
- Body: `{ data: {...}, mac, overallMac }`.
- `data`: `appId`, `orderId`, `transId`, `method`, `transTime` (long), `merchantTransId`, `amount` (long), `description`, `resultCode` (`1` thành công · `-1` thất bại), `message`, `extradata` (đã `encodeURIComponent`), `paymentChannel` (= `method`, tương thích cũ), **`oaMessageToken`** (token gửi Tin nhắn hành trình — xem `journey-message.md`).
- Phải kiểm tra `mac`/`overallMac`; nếu dùng `method`, `extradata`… phải kiểm `overallMac`. **`amount` của `orderId` phải khớp `amount` lưu ở hệ thống đối tác.**
- Phản hồi: `{ returnCode, returnMessage }` — `1` thành công · `2` trùng `transId` (đã cung cấp dịch vụ trước đó) · khác: thất bại (**"không callback lại"**).

> Docs ghi giá trị "khác 1/2" là thất bại **và không callback lại** → không trông chờ Zalo retry; lưới an toàn là job đối soát `getOrderStatus`. [ZALO + KHUYẾN NGHỊ]

```ts
// server: callback handler (Express shown)
app.post("/webhooks/checkout/callback", ipAllowlist(["118.102.2.29", "49.213.78.2"]), express.json(), async (req, res) => {
  const { data, mac, overallMac } = req.body ?? {};
  if (!data || typeof data !== "object") return res.json({ returnCode: -1, returnMessage: "Bad request" });

  const macData =
    `appId=${data.appId}&amount=${data.amount}&description=${data.description}` +
    `&orderId=${data.orderId}&message=${data.message}&resultCode=${data.resultCode}&transId=${data.transId}`;
  if (!safeEqualHex(hmac(macData), mac) || !safeEqualHex(hmac(sortedKv(data)), overallMac)) {
    logger.warn({ event: "checkout_bad_mac", orderId: data.orderId });
    return res.json({ returnCode: -1, returnMessage: "Invalid MAC" });
  }

  try {
    // Express 4 does not catch async errors: keep every await inside try (a DB error must not crash the process)
    const order = await orders.findByZaloOrderId(String(data.orderId));
    if (!order) return res.json({ returnCode: -1, returnMessage: "Order not found" });
    if (order.amount !== Number(data.amount)) {
      logger.error({ event: "amount_mismatch", orderId: data.orderId });
      return res.json({ returnCode: -1, returnMessage: "Amount mismatch" });
    }
    // ONE atomic transaction: unique(transId) insert + order state change (+ store oaMessageToken)
    await db.transaction(async (tx) => {
      await tx.payments.insert({ transId: String(data.transId), orderId: order.id, amount: Number(data.amount) });
      if (Number(data.resultCode) === 1) await tx.orders.markPaid(order.id, { oaMessageToken: data.oaMessageToken });
      else await tx.orders.markFailed(order.id);
    });
  } catch (e) {
    if (isUniqueViolation(e)) return res.json({ returnCode: 2, returnMessage: "Duplicate transId" });
    logger.error({ event: "checkout_callback_failed", orderId: data.orderId });
    return res.json({ returnCode: -1, returnMessage: "Processing failed" });
  }
  return res.json({ returnCode: 1, returnMessage: "Success" });
});
```

Ba điểm bắt buộc của handler [KHUYẾN NGHỊ — chống double-spend/mất đơn]:
1. Tính `overallMac` trên **đúng object `data` nhận được** (mọi key, kể cả key mới như `oaMessageToken`), không dựng lại từ danh sách field cố định.
2. Ghi `transId` (UNIQUE) và cập nhật đơn trong **cùng một transaction**; không dùng "kiểm tra tồn tại rồi ghi" (TOCTOU).
3. Không giao hàng/kích hoạt dịch vụ trước khi 3 bước verify MAC → đối chiếu amount → commit hoàn tất.

Nếu chạy sau proxy/load balancer, lấy IP gốc từ header do **proxy của bạn** đặt (vd. `X-Forwarded-For` với `trust proxy` cấu hình đúng), không tin header do client gửi. [KHUYẾN NGHỊ]

### 7.2 `notify` — COD / chuyển khoản (toàn diện)

[ZALO `webhooks/notify`] Gọi khi người dùng **chọn** COD hoặc BANK (chưa phải đã trả tiền), `POST` tới Notify Url. Body `{ data: { appId, orderId, method }, mac }`, `mac = HMAC(privateKey, "appId=..&orderId=..&method=..")`. Phải trả `{ returnCode: 1, returnMessage }` thì luồng thanh toán của người dùng mới tiếp tục. Khi thu tiền xong (giao COD/nhận chuyển khoản) → `updateOrderStatus` (`cod-callback-payment` / `bank-callback-payment`).

> Trang `notify` không ghi IP nguồn; áp cùng allowlist với callback là [CHƯA XÁC MINH] — xác nhận với Zalo trước khi chặn cứng.

### 7.3 VNPay IPN processing notification (chỉ sandbox)

[ZALO] Mục đích: cung cấp dữ liệu cho hồ sơ kiểm thử SIT của VNPay. **Không dùng để cập nhật đơn** — dùng `callback`. Body `{ ipnResponseData, ipnReceivedData, ipnRequestIP }`, trả `{ returnCode: 1, returnMessage: "Success" }`. Docs không mô tả chữ ký cho webhook này → coi là dữ liệu tham khảo, không hành động dựa trên nó.

## 8. Mã lỗi Checkout SDK

[ZALO `checkoutSdk/errorcodes`]

| Mã | Ý nghĩa | Gợi ý |
|---|---|---|
| `0` | Thành công | |
| `-2001` | Không có quyền | `checkTransaction` đơn của người khác; `updateOrderStatus` sai endpoint so với phương thức của đơn |
| `-2002` | Session không hợp lệ | kiểm tra Access Token |
| `-2003` | Quá nhiều request | xem `msg` để biết giới hạn |
| `-2101` | MAC sai | so với MAC Debug Tool; PrivateKey của Mini App khác |
| `-2102` | Request body không hợp lệ | body không phải JSON |
| `-2103` | Tham số không hợp lệ | thiếu/sai field, xem `msg` |
| `-2104` | Mã phương thức Platform không hợp lệ | |
| `-2105` | `resultCode` không hợp lệ | xem mâu thuẫn ở §6 |
| `-2201` | Phương thức không hợp lệ | chưa cấu hình phương thức |
| `-2203` / `-2204` / `-2205` | `orderId` / `refundId` / `transId` không hợp lệ | |
| `-2301` | Phương thức chưa được kích hoạt | |
| `-5000` | Lỗi không xác định | liên hệ Zalo |

## 9. Sandbox & kiểm thử

- Dùng mã `*_SANDBOX`; chỉ admin/dev/test user thấy. [ZALO]
- `createOrder` chỉ chạy **trong Zalo thật** (Device mode), không chạy trên trình duyệt/simulator. [ZALO FAQ]
- Kiểm MAC bằng `checkoutSdk/macdebugtools` trước khi tích hợp. [ZALO]
- Tách PrivateKey/Callback URL theo môi trường; không dùng khoá production ở môi trường test. [KHUYẾN NGHỊ]
- Kịch bản bắt buộc test: MAC sai → từ chối; callback trùng → `returnCode: 2`; amount lệch → từ chối; không có callback 20 phút → đối soát; user thoát (`-2`). [KHUYẾN NGHỊ]

## 10. Changelog đáng chú ý

[ZALO `checkoutSdk/changelog`] 2025-04-24 ZMP SDK 2.45.0: thêm `PaymentDone`, bỏ qua Redirect Path khi có listener, **MAC bắt buộc** · 2025-04-02 cập nhật bảng mã lỗi · 2025-03-06 webhook VNPay IPN processing notification · 2024-04-26 Checkout SDK V2. Mục Chuyển khoản ngân hàng Beta (Checkout Popup) có trong tài liệu nhưng chưa có dòng changelog.
