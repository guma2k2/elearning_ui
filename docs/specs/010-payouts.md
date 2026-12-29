# 010: Payouts

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `00bbe06`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, sections 25 and 26, called "the guide" below. The API's own spec `013-instructor-payouts.md` explains the reasons. Where the two differ, the guide counts.

Instructors see what they earn and save their bank account. Admins see whom to pay, make the transfer at their bank, and mark it as paid. Admins also set the share of the instructors. This spec follows [005](005-instructor-area.md) and [006](006-admin-pages.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and the API's source. No app was run.

### Pages

| Page | Address | Who | Screen in the design (`project/`) |
|---|---|---|---|
| Earnings (new) | `/admin/earnings` | Instructors | `TeachEarnings` with `-account`, `-new`, `-payouts`, `-mobile` |
| Payouts (new) | `/admin/payouts` | Admins | `AdminPayouts` with `-pay`, `-paid`, `-mobile`, `-pay-mobile` |
| System settings, "Revenue share" (new group) | `/admin/settings?group=share` | Admins | `AdminSettings-share` |
| Dashboard | `/admin` | Admins, instructors | `Dashboard`, `Dashboard-instructor`. None for the changes here |

### What is wrong today

- The API records what each instructor earns, but nobody can see it on the website.
- Instructors can't save a bank account. Without one, the API lets nobody mark a payout.
- The share can be changed only with a direct request to the API.

### How the API works

- Each sold course gives its instructor a share of what the student paid, rounded down. Courses of admins and free courses earn nothing.
- The share of the moment of the sale counts. A new share changes no earlier sale.
- A payout covers **everything** that is unpaid up to the end of a month, earlier months included. Parts can't be paid.
- The API sends no money. It marks the earnings as paid, with a copy of the bank account that is saved at that moment. This can't be undone.
- Marking needs the exact total. Otherwise the API refuses it.
- A month is the one in the time zone of the instructor. Admins can use a month only when it is over everywhere, from 12:00 UTC on the 1st. In Vietnam, that is 19:00.
- Deactivated instructors, and those who became admins, stay in the list until they are paid.
- There are no notifications about payouts.

### Where the design and the API differ

| Design | API | Plan |
|---|---|---|
| The months to choose from are fixed | The current month is refused, also in the first hours of the next one | The website works out the last 3 months that the API accepts (rule 13) |
| "Mark as paid" always works | It can be refused, because someone else was faster, the amount changed or the account is gone | Rules 18 to 21 |
| The account of the dialog is the one that is saved | The API saves the account of the moment of marking | The website checks it again first (rule 18) |

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| What if the bank account changes while an admin pays? | The website loads account and amount again before marking. If something changed, the admin sees both and decides |
| Do payouts appear on the admin dashboard? | Yes, under "Waiting for you", with a link |
| How are the two different numbers explained? | A short text with a link under "Sales" on the instructor's dashboard |
| Which months can an admin choose? | The last 3 finished ones, the newest at first |

## Do

- Show instructors what is unpaid, what each sale gave them, and what was sent.
- Give admins everything they need for the transfer, ready to copy.
- Say clearly that the website sends no money, and that marking can't be undone.
- Say after a refusal whether the admin has to do something at the bank.

## Don't

- Don't write that the website pays or sends money when an admin marks a payout.
- Don't calculate earnings, shares or totals from the list on the page. Only the API's amounts count.
- Don't let instructors ask for a payout, and don't let admins enter or change a bank account.
- Don't put account numbers, names, references or amounts into addresses, logs or the browser's storage.
- Don't show payouts in the bell or in the notification settings. The API has none.
- Don't add a file to download, a QR code for the transfer, taxes or a minimum amount.
- Don't add npm packages, and don't change the API.

## Rules

### A. Instructor: Earnings

1. "Earnings" is in the instructor's menu, between "Courses" and "Profile". Only instructors can open it. Admins get "No access".
2. "Not paid to you yet" shows two amounts: "From finished months" and "This month so far". The second is the unpaid amount without the first.
3. "Your bank account" shows bank, account number and account name, with "Change". Without an account, it says that no payout is possible until one is added, and offers "Add a bank account".
4. "Sales" lists each sold course: title, date and time, what the student paid, the share in percent, what the instructor gets, and "Paid" or "Not paid yet". It names no student.
5. "Payouts" lists each payout: month, date, account number, bank reference and amount.
6. Both lists show 10 per page, newest first. The chosen list and the page are in the address.
7. Under "Sales" on the instructor's dashboard, a text says that this is what students paid and that their own share is in Earnings, with a link. Admins don't see it.

### B. Instructor: Changing the bank account

8. The dialog asks for bank, account number, account name and the current password. When changing, the saved account is filled in. The password never is.
9. Bank and account name are required, with at most 100 characters. The account number has 6 to 30 letters without accents or digits. Spaces in it are removed. Mistakes are shown at the field, and nothing is sent.
10. A wrong password is shown at its field. After too many attempts, the dialog says so. In both cases, everything typed stays, and the saved account doesn't change.
11. After saving, the dialog closes, the new account is on the page, and a message confirms it. The dialog says that it counts for the next payouts.

### C. Admin: Payouts

12. "Payouts" is in the admin menu after "Refunds". Only admins can open it. Instructors get "No access".
13. "To pay" lists who has unpaid money until the end of the chosen month: name, email, bank account, number of sales and amount. The choice has the last 3 months that the API accepts, with the newest at first. A text says that unpaid money from earlier months is included.
14. An instructor without a bank account is listed with "No bank account yet", and "Pay" can't be used. A text explains what they have to do.
15. "Paid" lists all payouts, newest first: name, date, month, account the money went to, bank reference and amount.
16. "To pay" shows the number of instructors. The chosen list, the month and the page are in the address. An unknown value or a month that is not among the 3 opens the default.
17. "Pay" loads the entry again and opens a dialog with the amount, bank, account number and account name. Amount, account number and account name can be copied, the amount as digits only. The dialog says how many sales it covers, until which month, that the page sends no money, and that the transfer comes first because marking can't be undone. The bank reference is required, with at most 100 characters.
18. "Mark as paid" loads the entry again first. If the account or the amount is no longer the one in the dialog, nothing is marked. The dialog then shows the old and the new values, and the bank reference stays.
19. After a changed **account**, the admin can go on with "Mark as paid anyway". The dialog says that the history will show the new account, although the money may have gone to the old one.
20. After a changed **amount**, the dialog says that the transfer must match the new amount before it can be marked. The admin can then use "Mark as paid" for the new amount.
21. If nothing is left to pay, the dialog closes and says that this instructor was already marked as paid, and to look in "Paid" before sending money again. If the bank account is gone, or the instructor doesn't exist anymore, the reason is shown, and nothing is marked.
22. If no answer arrives after "Mark as paid", the dialog says that it may have been saved. Trying again is safe, because the API never pays the same sale twice.
23. After marking, the dialog closes, a message names the amount and the instructor, and the entry moves from "To pay" to "Paid". If it was the last one of the last page, the page before it opens.

### D. Admin: Dashboard

24. "Waiting for you" shows how many instructors have unpaid money until the end of the newest month of rule 13, with a link to "To pay". Instructors without a bank account count too. At 0, it is not shown.
25. If this number can't be loaded, the others stay and the error is shown, as for the other numbers.

### E. Admin: Revenue share

26. "Revenue share" is a group of System settings, between "Security policy" and "Notifications". The field "Instructor gets" takes a whole number from 0 to 100, with "−" and "+".
27. Below it, an example shows how a sale of 200.000 ₫ is divided between the instructor and the website, with a bar. It follows the number while typing, and is hidden while the number is not valid.
28. A text says that a change counts only for orders paid after saving, and that courses of admins earn nothing.
29. Saving, unsaved changes and failed loads work as in the other groups (rules 25, 27 and 28 of [009](009-notifications.md)).

### F. All parts

30. A double click sends one request.
31. Amounts are in đồng, without decimals. Dates are in the time zone of the account. Months are shown as the API sends them, without a time zone.
32. After a failure, everything typed is still there, except the password. After a failed load, "Try again" is offered, and nothing is shown as 0 or as empty.
33. An empty list says what comes there. If everyone is paid, "To pay" says so.
34. All texts exist in English and Vietnamese.

## Notes for the implementation

- **Loading an entry again:** the API can't return one instructor of the due list. Go through its pages, as `useCheckRefundMutation` does. The list is sorted by instructor, and entries move to other pages when others are paid.
- **Rule 18 leaves a gap of about a second** between checking and marking. Only the API could close it.
- **The newest month** is the month before that of "now minus 12 hours" in UTC. Use the `Date` of the website's server or the browser's clock. If the API refuses the month because the clock is wrong, show the error and not "Everyone is paid".
- **`month` is `yyyy-MM`.** Don't turn it into a `Date` in the time zone of the browser, because that can show the month before. `sales.monthOfYear` has the names in both languages.
- **"This month so far" of rule 2** is `unpaid_amount` minus `payable_amount`. Both come in one answer.
- **Rule 1:** the staff area has `ADMIN_ONLY_PREFIXES` but nothing for instructors only. `src/proxy.ts` needs the opposite, and `/admin/payouts` goes to the existing list.
- **Existing parts:** `PagedList`, `FilterChips`, `CopyableFacts`, `DecisionDialog`, `useSubmitOnce`, `FormNumberInput`, `SettingsCard`, `SystemSettingsView`, `WaitingList`. `PagedList` belongs to the admin feature, so it moves to the shared folders if Earnings uses it.
- **`SalesSection` is shared** by both dashboards. The text of rule 7 comes from the instructor's page, not from a check of the role inside it.
- **The password attempts** are shared with changing the staff password and email: 10 in 15 minutes.
- Texts are needed for `payout_amount_changed`, `payout_nothing_to_pay` and `payout_account_missing`.
- After saving the account, changing the share or marking a payout, load the affected lists and the dashboard number again.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Earnings, bank account, text on the instructor's dashboard | 1 to 11 |
| 2 | Payouts, number on the admin dashboard | 12 to 25 |
| 3 | Revenue share | 26 to 29 |

Rules 30 to 34 count for all. **PR 1 goes live first,** because nobody can be paid before the instructors have saved an account. PR 3 can go live at any time.

## Done when

Checked in the browser against a fake API. The points marked "real API" need the real one.

**Every pull request**

- [ ] `npm run typecheck`, `npm run lint` and `npm run build` pass.
- [ ] The pages work at 360, 768 and 1280 px, in both languages, and with only the keyboard.
- [ ] A double click on each button that sends something sends one request.
- [ ] Long names, emails, titles and references break no layout, and HTML in them is shown as text.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] The two amounts add up to `unpaid_amount`, also when one or both are 0.
- [ ] A new instructor sees the empty lists and "Add a bank account".
- [ ] Each invalid field is refused at the field. An account number with spaces is saved without them.
- [ ] A wrong password and too many attempts show their text, and what was typed is still there.
- [ ] A share of 0, 50 and 100 percent is shown as the API sends it.
- [ ] If one of the four parts can't be loaded, the others still work.
- [ ] An admin who opens `/admin/earnings`, and a student, get "No access".
- [ ] The dashboard text is there for instructors and not for admins.
- [ ] A real sale appears with the right share. (real API)

**PR 1: two things at the same time**

- [ ] The account is changed in two tabs: the last one wins, and both show it after a reload.
- [ ] An admin marks a payout while the page is open: after a reload, the sales are "Paid", the payout is listed, and the amount is lower.

**PR 2**

- [ ] The 3 months are right in the middle of a month, on the 1st before and after 12:00 UTC, and in January.
- [ ] The copied amount has only digits, and the copied account number has no spaces.
- [ ] An instructor without an account can't be paid, and the text explains why.
- [ ] After marking, the entry is in "Paid" with the month, account and reference, and the dashboard number is lower.
- [ ] No reference, one of only spaces and one of 101 characters are refused at the field.
- [ ] An instructor who opens `/admin/payouts` gets "No access".
- [ ] No account number, reference or amount is in an address or in the server's log.
- [ ] The amounts agree with the sales of a real instructor. (real API)

**PR 2: two things at the same time**

- [ ] The instructor changes the account while the dialog is open: nothing is marked at first, both accounts are shown, and going on works.
- [ ] The amount changes while the dialog is open: the same, with both amounts.
- [ ] The instructor's account is gone while the dialog is open: the reason is shown, and nothing is marked.
- [ ] Two admins mark the same instructor: the second one reads that it was already marked. There is one payout.
- [ ] The answer to "Mark as paid" gets lost: the dialog says that it may have been saved, and trying again creates no second payout.
- [ ] An entry moves to another page while the list is open: "Pay" still opens the right one.

**PR 3**

- [ ] 0, 50 and 100 are saved and still right after a reload. Empty, -1, 101, 12.5 and letters are refused at the field.
- [ ] The example is right for 0, 33, 50 and 100.
- [ ] Leaving with unsaved changes asks first, in all three groups.
- [ ] After a failed save, the number is still there. After a failed load, nothing can be saved.
- [ ] After a change, an old sale keeps its share and a new one has the new share. (real API)

**PR 3: two things at the same time**

- [ ] Two admins save different shares: the last one wins, and both see it after a reload.

## Before it goes live

- The API's script `docs/sql/add_instructor_payouts.sql` must have run on the database. It also records the earnings of earlier orders. Its own notes explain orders with a partial refund.
- Tell the instructors to save their bank account before the first payout.
- **Ask an accountant about taxes before paying real money.** The system withholds nothing and creates no documents.
- Agree on who makes the transfers. Two admins who make the same transfer pay twice at the bank, although only one of them can mark it.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **A changed account can still be marked** (rule 19). The money is already sent then, and the API offers no way to enter the old account.
2. **The address of Earnings is `/admin/earnings`,** like all pages of the instructor area.
3. **Account numbers are shown in full,** to the instructor and to admins, as in the design.
4. **On the 1st, instructors can see "From finished months" some hours before admins can pay it,** because the API waits until the month is over everywhere.
5. **Someone who became an admin can't open Earnings** and can't save an account anymore. The API's spec advises saving it before the change.
6. **A wrong marking can only be corrected in the database.** The API has no undo.
7. **If a student is paid back later, the instructor's share stays.** This is how the API works.
8. **New words:** Earnings = Thu nhập, Payouts = Trả tiền giảng viên, Your bank account = Tài khoản ngân hàng của bạn, To pay = Cần trả, Paid = Đã trả, Bank reference = Mã tham chiếu ngân hàng (as in Payments), Mark as paid = Đánh dấu đã trả, Revenue share = Chia doanh thu. If the website already has a word, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
