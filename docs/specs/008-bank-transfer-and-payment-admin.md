# 008: Bank transfer and payment admin

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `ddbddc2`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, sections 11 and 12, called "the guide" below. The API's own specs `004-no-double-payment.md` and `012-cart-order-payment-fixes.md` (part H) explain the reasons.

Students can pay by bank transfer with a QR code, next to VNPay. Admins handle the money that the system can't use by itself: payments to check, transfers without an order, and refunds. This spec follows [003](003-shop-pages.md) and [006](006-admin-pages.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and parts of the API's source. No app was run. The QR image service was asked once, with the example of the guide.

### Pages

| Page | Address | Who | Screen in the design (`project/`) |
|---|---|---|---|
| Checkout | `/payment/checkout`, `/payment/checkout/course/{id}` | Students | `Checkout`, `Checkout-mobile`, `Checkout-changed` |
| Bank transfer (new) | `/payment/transfer/{orderId}` | Students | `Transfer`, `Transfer-expired`, `Transfer-mobile` |
| Results of a payment | On the page above, and `/vn-pay-callback` | Students | `PaymentPanel`, `Payment-states` |
| Purchase history | `/purchase-history` | Students | `Orders`, `Orders-mobile`. None for "Pay now" |
| Payments (new) | `/admin/payments` | Admins | `AdminPayments` with `-check`, `-transfers`, `-assign` and the mobile ones |
| Refunds (new) | `/admin/refunds` | Admins | `AdminRefunds`, `AdminRefunds-send`, `AdminRefunds-mobile` |
| Dashboard | `/admin` | Admins | `Dashboard` |

### What is wrong today

- Students can pay only through VNPay.
- A student who leaves VNPay can't pay the same order again, although the API allows it for 15 minutes.
- A payment under review, a transfer without an order and a refund can be handled only with direct requests to the API. Until then the student has paid and has no course, or has paid twice.

### How the API works

- An order can be paid for 15 minutes, by VNPay **and** by transfer. The first money that arrives completes it. Money that arrives after that is listed for an admin to pay back.
- A transfer is found by its code in the transfer note. Asking for the QR code again returns the same code.
- **A late transfer still completes the order**, even if the order has expired, was replaced or was cancelled.
- A transfer with a wrong amount puts the payment under review. Several short transfers are not added up.
- The order's status changes shortly after the money, so the course can come some seconds later.
- The API sends no money. An admin pays back at the bank or at VNPay, and only marks it.
- Decisions about payments, transfers and refunds can't be undone.

### Where the design and the API differ

| Design | API | Plan |
|---|---|---|
| "Payment code" `EL…` when checking a transfer | The list has no payment code. `txn_ref` is only for VNPay | Show "Transaction code" only for VNPay. For a transfer, show the bank reference |
| Help for money that arrived twice speaks only of the bank | It can also be a VNPay payment (`provider`), without a transfer note | The text follows `provider` (rule 27) |
| "Pay another way" goes back to the checkout | One order can be paid both ways | Opens VNPay for the same order |
| The QR image can be saved | The image service doesn't let other websites read its image | The website's server loads the image (rule 9) |

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| Can a waiting order be paid from the purchase history? | Yes, by VNPay or by bank transfer |
| What does "Pay another way" do? | It opens VNPay for the same order. No second order is created |
| Does the admin see the order before using a transfer for it? | Yes: student, courses, amount and status, with a warning if the amount differs |
| Is the dialog enough for "I sent the money"? | Yes, as in the design, without a checkbox |

## Do

- Let students choose how they pay, for a new order and for a waiting one.
- Show the transfer details as text too, so that nobody depends on the QR code.
- Say clearly when a student must not pay again.
- Give admins the three lists, and show their open work on the dashboard.

## Don't

- Don't decide on the website that an order is paid. Only the API's status counts.
- Don't create a second order to change the way of paying.
- Don't write that the website sends a refund or a payment. It never does.
- Don't let the address or the browser choose which image the website's server loads.
- Don't put bank details, amounts or codes into addresses or logs.
- Don't add notifications to the bell (009) or payouts (010), not even disabled.
- Don't add npm packages, and don't change the API.

## Rules

### A. Checkout

1. "How do you want to pay?" has two choices: "VNPay", which is chosen at first, and "Bank transfer". An order with a total of 0 shows no choice and works as today.
2. With "Bank transfer", the button places the order and opens `/payment/transfer/{orderId}`. Refused orders work as today, for both ways.
3. If the total has changed, the dialog of today asks first, and then goes on with the chosen way.

### B. The page "Pay by bank transfer"

4. It shows the QR code, bank, account number, account name, amount and transfer note as the API returns them. Account number, amount and transfer note have a "Copy" button. The amount is copied as digits only.
5. It says to keep the amount and the transfer note exactly as shown.
6. A bar says that the page is waiting and updates by itself, with the time left. The time follows the server's clock, not the one of the device.
7. The status is asked about every 3 seconds, and at once when the student comes back to the page. A failed request changes nothing on the page, and the next one follows as usual.
8. The page works after a reload, in a second tab, and from its address, until the time is over.
9. "Save the QR image" saves it as a file, because nobody can scan the screen of their own phone. The website's server gets the image from the address that the API returns for this order of the signed-in student. If the image can't be loaded, the page says so with "Try again", and the details stay.
10. When the time is over, the QR code and the details disappear, and the page goes on asking until the order is no longer waiting.
11. The end of the order decides what the page shows:

| Status | Failure code | The page says |
|---|---|---|
| `SUCCESS` | | "Payment received", as after VNPay |
| `FAILURE` | `EXPIRED` | The time to pay is over. Whoever already sent the money must not send it again: the courses are added when it arrives |
| `FAILURE` | `UNDER_REVIEW` | "We are checking your payment". Don't pay again |
| `FAILURE` | `PAYMENT_FAILED`, `REPLACED`, `CANCELLED_BY_ADMIN` | This order can't be paid anymore, and why. Whoever already sent the money must not send it again |

12. If the order is paid already when the page opens, or its time is over, rule 11 applies too. It is never shown as an error.
13. An order that doesn't exist, or belongs to someone else, shows "This order does not exist" with a link to the purchase history. Any other failed load shows the error with "Try again".
14. After success, the cart, the purchase history and My learning are loaded again.
15. "Pay another way" opens VNPay for this order. Next to it, the page says to use it only if the money was not sent yet. If VNPay can't be opened, the page stays and says so.

### C. Purchase history

16. A waiting order has "Pay now", with the choice between VNPay and bank transfer. It says to pay only if no transfer was sent yet.
17. If the order can't be paid anymore (`order_expired`, `payment_already_processed`), the list is loaded again and the reason is shown.
18. The note of an expired order also says that whoever already sent the money must not order again: the courses are added when it arrives.

### D. Admin: Payments

19. The menu gets "Payments" and "Refunds" between "Orders" and "Coupons". Instructors who open the addresses get "No access".
20. "Payments" has two views with their numbers: "To check" and "Transfers without an order". View and page are in the address. Each list is oldest first, 10 per page, and is loaded again each time it opens.
21. **To check:** student, way of paying, problem, amount of the order, amount that arrived ("Not known" without one) and time.
22. "Check" opens a dialog with these details to copy: student, transaction code (only VNPay), bank reference (if there is one) and order ID. It says where to look: in the VNPay merchant portal or in the bank statement. For a wrong amount, it shows how much is too little or too much.
23. The admin has to choose one:
    - "The full amount arrived" (`ACCEPT`): the order is paid and the student gets the courses. If too much arrived, the dialog says to send the extra back first.
    - "It did not arrive, or I paid it back" (`CLOSE`): the order stays failed.
24. **Transfers without an order:** transfer note ("No note" without one), bank reference, problem, amount and time.
25. For `NO_CODE` and `PROCESSING_FAILED`, "Handle" asks to choose one:
    - "Use it for an order" (`ASSIGN`), as in rule 26.
    - "I paid it back, or it is not for a course" (`CLOSE`). No order changes.
26. **Using it for an order** has two steps:
    1. The admin enters the full order ID. Anything else is refused at the field, as in Orders. An unknown order and a paid order are refused there too.
    2. The dialog shows the order: student, courses, amount, status and time. If its amount differs from the transfer, a warning says that the payment will go to "To check" and that the student doesn't get the courses yet. The admin confirms, or goes back to change the ID.
27. For `ALREADY_PAID`, "Handle" only offers "Mark as paid back" (`CLOSE`). The help says to pay back at the bank, or in the VNPay merchant portal if the money came through VNPay.
28. Each dialog says that this can't be changed later. After success, a message says what happened, and both lists and their numbers are loaded again.
29. If someone else was faster (`payment_not_in_review`, `transaction_not_found`), the dialog closes, the lists are loaded again, and a message says that someone else has already handled it.
30. If the order was paid between the two steps of rule 26 (`payment_already_processed`), the dialog says so and goes back to the first step. The transfer stays in the list.

### E. Admin: Refunds

31. The list shows student, amount to send back, amount paid, way of paying and time, oldest first, 10 per page.
32. "Refund" opens a dialog with these details to copy: student, amount to send back (digits only), bank reference (if there is one) and order ID. It says where to send the money back, that this page doesn't send any, and that this can't be changed later. If only a part is sent back, it says that the student keeps the other courses.
33. Opening the dialog checks again that the refund is still in the list. If not, it says that someone else has already handled it.
34. "I sent the money" marks it and removes it from the list.

### F. Dashboard

35. "Waiting for you" also shows payments to check, transfers without an order, and refunds to send, each with a link to its list. A number of 0 isn't shown, as today.

### G. All parts

36. A double click sends one request. Buttons are off while a request runs.
37. When a request fails without an answer, dialogs stay open with what was chosen and typed.
38. An empty list says what comes there. A failed load shows the error with "Try again".

## Notes for the implementation

- **QR image:** a new Route Handler takes only the order id. It calls `POST /payments/sepay` with the student's token, loads `qr_url` from the answer, passes on only images, and is not cached. The image service returned a PNG without `Access-Control-Allow-Origin`, so the browser can show the image but can't save it by itself.
- **Time left:** compare `expires_at` with the `Date` header of the answer. A phone with a wrong clock would otherwise hide the QR code too early or too late.
- **Asking for the status:** `refetchInterval` stops in a hidden tab. That is fine, because coming back asks at once.
- `POST /payments/sepay` returns `payment_already_processed` for paid **and** failed orders. Ask for the status then. It can still be `PENDING` for a moment after the payment, so go on asking.
- `useCheckout` opens VNPay today. The way of paying becomes an input. The restored page after the browser's "Back" (`pageshow`) must keep working.
- `ResultPanel` and `ResultLink` in `VnPayCallbackView.tsx` are needed twice, so they become a component of `src/features/commerce/`.
- The order of rule 26 comes from `GET /admin/orders/paging?orderId=`, as in Orders. `order_id` of a transfer is usually `null`. If it is there, fill it in.
- `PUT …/refunded` succeeds also when it was already marked, so it can't show that someone else was faster.
- `ADMIN_ONLY_PREFIXES` needs `/admin/payments` and `/admin/refunds`.
- Texts are needed for `payment_not_found`, `payment_not_in_review`, `payment_not_refundable` and `transaction_not_found`.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Admin: Payments | 19 to 30 |
| 2 | Admin: Refunds, dashboard | 19 (Refunds), 31 to 35 |
| 3 | Bank transfer for students | 1 to 15, 18 |
| 4 | "Pay now" in the purchase history | 16, 17 |

Rules 36 to 38 count for all. **PR 1 and 2 must be live before PR 3**, because transfers with a wrong amount or note need an admin.

## Done when

Checked in the browser against a fake API. The points marked "real API" need the real one.

**Every pull request**

- [ ] `npm run typecheck`, `npm run lint` and `npm run build` pass.
- [ ] The pages work at 360, 768 and 1280 px, in both languages, and with only the keyboard.
- [ ] A double click on each button that sends something sends one request.
- [ ] After a failed request, what was chosen and typed is still there.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] Each `reason` of the guide shows its problem and the right help, for VNPay and for transfers.
- [ ] A review without `received_amount` or `bank_tran_no`, and a transfer without a note, show no empty field.
- [ ] Nothing can be sent before a choice was made.
- [ ] An incomplete, an unknown and a paid order ID are refused at the field, and nothing is sent.
- [ ] With the same amount, the transfer leaves the list. With another amount, the warning is shown first, and the payment is in "To check" after that.
- [ ] Money that arrived twice can only be marked as paid back.
- [ ] An instructor who opens `/admin/payments` gets "No access".
- [ ] After a decision, the student has the courses, or can order again. (real API)

**PR 1: two things at the same time**

- [ ] Two admins decide the same payment, and the same transfer: the second one reads that it was already handled, and the entry is gone.
- [ ] The order is paid while an admin looks at it: the dialog says so, and the transfer stays in the list.
- [ ] The last entry of the last page is handled: the page before it opens.

**PR 2**

- [ ] A refund of a part and one of the whole amount show the right text. The copied amount has only digits.
- [ ] After "I sent the money", the refund is gone, also after a reload.
- [ ] The dashboard shows the three numbers with their links. One that can't be loaded shows the error, and the others stay.

**PR 2: two things at the same time**

- [ ] Another admin has already marked the refund: opening the dialog says so, and nothing is sent.

**PR 3**

- [ ] Both ways work from the cart and from "Buy now", with and without a coupon, and after a changed total. A total of 0 shows no choice.
- [ ] After the money arrives, the page changes by itself, and My learning, cart and purchase history are right without a reload.
- [ ] Each row of rule 11 shows its text, also when the page is opened only then.
- [ ] A reload keeps the same transfer note and the right time left, also on a device with a wrong clock.
- [ ] When the time is over, no QR code and no details are on the page.
- [ ] Someone else's order, an unknown one and a malformed id show "This order does not exist".
- [ ] The status can't be asked for a while: nothing changes, and the page goes on after that.
- [ ] The saved image can be read by a banking app. (real API)
- [ ] The image route refuses visitors, other students' orders and any address given to it.
- [ ] The website's server doesn't answer with something that is not an image.

**PR 3: two things at the same time**

- [ ] The page is open in two tabs: both show the same transfer note, and both change after the money arrives.
- [ ] The money arrives just when the time ends: the page ends with "Payment received" or with the text about the time that is over, and never asks to pay again.
- [ ] The student orders the same course again in another tab: the first page says that this order can't be paid anymore.
- [ ] The order is paid through VNPay in another tab: the page shows "Payment received".

**PR 4**

- [ ] A waiting order can be paid by VNPay and by transfer, with its own prices and coupon, and no new order is created.
- [ ] Other orders have no "Pay now".
- [ ] The order expires while the choice is open: the reason is shown, and the list has the new status.

## Before it goes live

- The API needs `PAYMENT_SEPAY_API_KEY`, `PAYMENT_SEPAY_BANK`, `PAYMENT_SEPAY_ACCOUNT_NUMBER` and `PAYMENT_SEPAY_ACCOUNT_NAME`. The payment code structure on SePay's website must have the prefix `EL`.
- The website's server must be able to reach `vietqr.app`.
- Try one real transfer with a small amount, and one with a wrong note.
- **An admin has to look at the lists every day**, because the bell comes only with 009. The API can already send emails about them.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **VNPay is chosen at first,** as in the design. The choice is not remembered.
2. **Copy buttons only where they help** (rule 4): account number, amount and note. Bank and account name are chosen or filled in by the banking app.
3. **"Pay another way" asks nothing,** but says to use it only if no money was sent. Paying both ways means that an admin has to pay one back.
4. **When the time is over, the page doesn't wait for late money.** It says that the courses are added when it arrives. The purchase history then shows the order as paid.
5. **Two admins can send the same refund twice** if both have the dialog open. The API doesn't tell the second one (see the notes). Rule 33 makes it less likely, but only the API could prevent it. Agree on who sends refunds.
6. **Handled entries can't be looked up again.** The API lists only open ones.
7. **New words:** Bank transfer = Chuyển khoản ngân hàng, Transfer note = Nội dung chuyển khoản, Payments = Thanh toán, To check = Cần kiểm tra, Transfers without an order = Giao dịch chưa có đơn hàng, Refunds = Hoàn tiền, Pay now = Thanh toán ngay, Pay another way = Thanh toán cách khác. If the website already has a word, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
