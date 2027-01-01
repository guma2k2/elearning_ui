# 006: Admin pages

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `802e3c7`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, called "the guide" below

The admin pages get the layout of the design and both languages. A new page lets an admin read a whole course before approving it. The dashboard says what is waiting. This spec follows [005](005-instructor-area.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and parts of the API's source. No app was run.

### Pages

All are for admins only.

| Page | Address | Screens in the design (`project/`) |
|---|---|---|
| Menu and top bar | all below | `AdminSide`, `AdminTop` |
| Dashboard | `/admin` | `Dashboard` |
| Courses | `/admin/courses` | `AdminCourses` and its variants |
| Course check (new) | `/admin/courses/review/{id}` | `AdminReview` and its variants |
| Reviews | `/admin/reviews` | `AdminReviews` |
| Orders | `/admin/orders` | `AdminOrders`, `AdminOrders-details` |
| Coupons | `/admin/coupons` | `AdminCoupons`, `AdminCoupons-edit` |
| Promotions | `/admin/promotions` | `AdminPromotions`, `AdminPromotions-new` |
| Courses of a promotion | `/admin/promotions/edit/{id}` | `AdminPromotion` |
| Categories | `/admin/categories` | `AdminCategories`, `AdminCategories-edit` |
| Students | `/admin/students` | `AdminStudents` |
| Staff | `/admin/users` | `AdminUsers`, `AdminUsers-new` |
| Account settings | `/admin/profile` | `AdminProfile` |

The layout for phones is in `project/screens.css`.

### Where the design and the API differ

| Design | API | This spec |
|---|---|---|
| Counts on the filter buttons and in "Waiting for you" | No request for counts | The total of a list request, rule 8 |
| Categories as a tree on one page | Pages of at most 50, last changed first | The website loads all pages and sorts them, rule 45 |
| Students are found by name or email | By email only | "Search by email" |
| Approving a review always works | It works even if the student has just changed the text | The website checks first, rule 29 |
| A promotion page shows name, discount and period | That request returns only the courses | The website takes them from the list of promotions |

### What is wrong today

- An admin can approve a course without seeing its content. Quiz answers and texts are spread over the editor.
- Nothing says that a course or a review is waiting.
- The dashboard can't show a single month.
- Search, filter and page are lost after a reload.
- The staff and student search says "name or email", but it finds only emails.
- One click on a badge deactivates an account and signs that person out, without asking.
- A promotion can't be deleted, and its courses page shows a number instead of its name.
- Orders, coupons and promotions use the time zone of the browser, not that of the account.
- The original price in an order is shown, but not what the student paid for each course.
- Admins can't set their language and time zone.
- An instructor who types the address of an admin page gets a page that can't load, instead of "No access".

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| Where does an admin approve and refuse a course? | Only on the new check page. The editor links to it |
| How are categories listed? | All at once, as a tree |
| What if a review changes while an admin reads it? | The website loads it again before approving, and shows the new version instead |
| Photo and "Account active" in the staff dialog? | Neither, as in the design |

## Do

- Build the pages above like the design, at every width, in both languages.
- Fix the problems above.
- Keep search, filter and page in the address.

## Don't

- Don't show what later specs own, not even disabled: "Unlock sign-in", two-step sign-in and devices (007), Payments and Refunds (008), the bell and notification settings (009), Payouts (010), System settings (007, 009, 010).
- Don't put payments, transfers or refunds in "Waiting for you". 008 adds them.
- Don't add filters that the API doesn't have, such as a role filter for staff or a student filter for orders.
- Don't change the pages of instructors, except for rule 5.
- Don't add an undo for a delete.
- Don't translate what people wrote, and don't show it as HTML.
- Don't change the API and don't add npm packages.

## Rules

### A. Menu, top bar and all lists

1. The menu has Dashboard, Courses, Reviews, Orders, Coupons, Promotions, Categories, Students, Instructors, Profile. Below 1024px it opens from a button.
2. The top bar is the one of 005, rule 2.
3. All admin pages follow the language of the admin. Dates, times and periods use the time zone of the account (004, rule 31), also in filters and forms. A form with times names the time zone.
4. An instructor who opens an admin-only address gets the page "No access".
5. Lists show 10 rows per page. Search, filter and page are in the address, so reload and back keep them. Changing one goes to page 1. A search starts with Enter or its button, a filter button at once.
6. If the last row of a page disappears, the page before it opens.
7. A list without rows says so, and says something else if a search or filter is active.
8. A filter button for waiting work shows how many there are. The number ignores the search. It is loaded again after every action on this page. With 0, or if it can't be loaded, the button has no number.
9. Everything that deletes, deactivates, ends, cancels, hides or refuses asks first. After a success, a message says what happened. If it fails, the question stays open and says why.
10. A reason is required and has at most 255 characters, with a counter. Only spaces count as empty.
11. While something is being sent, it can't be sent a second time.
12. If a row no longer exists, or its status changed elsewhere, a message says so and the list is loaded again.

### B. Dashboard

13. "Waiting for you" has a link with a number for each of these. The link opens the list with that filter.

| Text | Opens |
|---|---|
| courses to review | Courses, "In review" |
| courses edited after their last check | Courses, "Edited after check" |
| reviews to approve | Reviews, "Waiting" |

14. One with 0 is left out. With nothing left, it says "Nothing is waiting for you." If a number can't be loaded, an Alert with "Try again" appears, never "Nothing is waiting".
15. The four numbers, the chart, "Sales by course" and the Excel files work like 005, rules 64 to 68, but for all courses.

### C. Courses

16. The filters are In review, Edited after check, On sale, Not on sale, All. The first two have a number. The page opens with "In review". "Not on sale" is every draft and every refused course.
17. A row shows cover, title, category, instructor, status, price and last change. Below the title is the admin's last reason, if the course has one, or "Edited on 27/12/2026, after the last check."
18. The title opens the check page. The menu depends on the status:

| Status | Menu |
|---|---|
| In review | Review, Questions |
| On sale | Open, or "Check the changes" if it was edited, Edit, Questions, Take off sale |
| Draft, needs changes | Open, Edit, Questions, Submit for review, Delete |

19. "Take off sale" asks for a reason. Submitting and deleting work like 005, rules 9 and 10. "New course" works like 005, rule 11, and then opens "Not on sale", where the course is first.

### D. Course check

20. The head shows title, status, instructor, the number of sections and of lessons and quizzes, the last change, and the last reason. A course that was edited after its last check shows both times.
21. The buttons depend on the status. "Edit" opens the editor.

| Status | Buttons |
|---|---|
| In review | Refuse, Approve |
| On sale | Edit, Take off sale, and "Mark as checked" if it was edited |
| Draft, needs changes | Edit |

22. "Content" lists all sections with their items, numbered as in 005, rule 26. The open item is on the right. "Previous" and "Next" go through all items in order, and "2 of 8" says where the admin is. Below 1024px only the list or the item is shown.
23. A lesson shows its video, which can be played, and its text. A quiz shows its description and every question with its kind, all answers, the right ones and the explanations. An item without content is marked "Empty".
24. "Course page" shows cover, instructor, category, level, price, headline, description and the three lists of learning goals. An empty part says "Not filled in".
25. Nothing can be changed on this page. The open part and item are in the address.
26. "Approve" asks first and says that the course goes on sale right away. "Refuse" and "Take off sale" ask for a reason, which the instructor sees. "Mark as checked" doesn't ask.
27. The page never replaces what the admin is reading by itself. If the course was edited after the page was opened, "Approve" and "Mark as checked" are refused. Then an Alert says "This course has just changed" with "Load the new version". Until that is clicked, both buttons are off. "Refuse" and "Take off sale" still work.
28. In the editor, admins no longer have Approve, Refuse, "Take down" and "Mark as checked". They get the link "Check this course" instead. The rest of the editor stays.

### E. Reviews

29. Before approving, the website loads the review again. If its text, stars or status changed, or it is not found on this page of the list anymore, nothing is approved. The list shows the new state, and a message says "This review has changed. Read it again."
30. The filters are Waiting, Approved, Refused, All. "Waiting" has a number and is open first. The search finds words in the text.
31. A review shows student, course, date, stars, status, the full text, and the last reason. A waiting review that was refused before says "Refused before: …".
32. The buttons depend on the status: Waiting has "Approve" and "Refuse", Approved has "Hide", Refused has "Approve". "Refuse" and "Hide" ask for a reason, which the student sees.

### F. Orders

33. The filters are All, Waiting for payment, Paid, Failed. The search needs a full order ID. Anything else gives an error at the field, and nothing is sent.
34. "From" and "To" are days, and both count completely. If "From" is after "To", an error says so, and nothing is sent. "Clear" removes the ID and both days.
35. A row shows the first course and how many more, the student's email, status, total and time. A failed order says why, in the words of the design. "Payment needs a check" stands out.
36. The details show the order ID with a copy button, every course with the price that was paid and the original one if it was higher, coupon and total. An internal note says that only admins see it.
37. Only an order that waits for payment can be cancelled, with a reason. The dialog says that students don't see the reason, and that the order stays if the money has already arrived.

### G. Coupons

38. A coupon is "Planned", "Active", "Used up" or "Ended". "Ended" goes before "Used up", and "Used up" before "Planned". The status comes from its times, its limit and the clock of the browser.
39. A row shows code, status, discount, period, and "12 of 100" or "340, no limit".
40. The form has code, discount (a whole number from 1 to 100), limit (empty means none), start and end. The code is sent in capitals. The end must be after the start. A code that is taken gives an error at its field. When editing, the form says how often the coupon was used. The limit can be lower than that.
41. "End now" is for active and used up coupons that have started. It sets the end to now and keeps the rest.
42. A coupon that was used shows "Used, can't be deleted", and it is off. If the API refuses a delete because of an order, a message says to end the coupon instead.

### H. Promotions

43. A row shows name, status (Planned, Active, Ended), discount and period. The form has name (at most 255), discount, start and end. After creating, the page with its courses opens. If new dates overlap with another promotion of one of its courses, the form says so.
44. A promotion can be deleted when it has no courses. Otherwise, a message says to remove them first. The page of its courses shows name, discount, period and how many it has. It has a search by title and "Assign" or "Remove" for each course, which are saved at once. A text says that courses of an overlapping promotion are not listed.

### I. Categories

45. All categories are on one page, each subcategory below its parent, both sorted by name. The search finds names while typing. A parent that fits shows all its subcategories, and a subcategory that fits shows its parent.
46. A row shows name, description, and "Shown" or "Hidden". A subcategory of a hidden parent is "Hidden".
47. The form has name (at most 40), "Inside", description (at most 255) and "Show on the website". "Inside" lists the top-level categories and marks hidden ones. It is off for a category with subcategories. A name that is taken gives an error at its field.
48. "Add one inside" opens the form with the parent chosen. A category with subcategories shows "Delete the ones inside first", and it is off. If courses use the category, a message says so.

### J. Students and staff

49. Both lists show photo or initials, name, email and status, and are searched by email. The staff page is called "Instructors" and asks the API for instructors only (`role=ROLE_INSTRUCTOR`). It shows no role.
50. "Deactivate" asks first and says that the person is signed out on every device. "Activate" doesn't ask.
51. The own row says "This is you" and has only "Open your profile".
52. The form for staff has first and last name (at most 20 each), email (at most 50), gender, date of birth and password. A new account is always an instructor. The password rules are loaded from the API and checked while typing. When editing, an empty password keeps the old one.
53. New accounts are active. Saving an account changes neither its photo nor its status, also if another admin has just deactivated it.
54. An email that is taken gives an error at its field. When editing, the form says that a new email or password signs the person out everywhere.
55. An account with courses, answers, earnings or payouts can't be deleted. A message says to deactivate it instead.

### K. Account settings

56. They work like 005, rules 69 to 72.

### L. Loading and errors

57. As in 003, rule 49: a part that can't be loaded shows an Alert with "Try again", never an empty state.
58. A course or promotion that doesn't exist shows "not found" with a link to its list.
59. When saving a form fails, the typed values stay.

## Notes for the implementation

- **Shared parts:** dashboard, settings, new course and course actions are in `features/teach` today. Move what both need to shared folders. Don't import between `teach` and `admin`.
- **Splitting files:** `adminApi.ts` (543 lines) and `adminSchemas.ts` should not grow. Give each area its own file and delete the old parts with the page they belong to.
- **`EnglishContent`** wraps the admin pages one by one until their pull request. The menu follows the language from PR 1. The last one removes it if nothing uses it anymore.
- **Counts:** `total_elements` of a list request with `pageSize=1`. Keep their query keys below the key of the list, so that they are loaded again with it.
- **Approving a course:** send `content_updated_at` exactly as text, as today. The query of the check page must not load again by itself, neither when the window gets the focus nor after a mutation elsewhere.
- **One review:** there is no request for a single one. Load the same page of the list again and compare `content`, `rating_star` and `status`.
- **Categories:** at most 50 per page. If something changes between two pages, one can be missing or appear twice, so remove duplicates by id.
- **Coupons and promotions:** `PUT` replaces everything. "End now" sends the stored code, discount, limit and start again.
- **Staff:** `PUT` needs `active`. Load the account just before saving and send that value. Leave out `photo`, `timezone` and `language`, then they are kept.
- **Times with seconds:** today's form can store them. Saving a coupon or promotion unchanged must keep them.
- **Category:** leaving out `parent_id` moves it to the top level, so send it when editing a subcategory.
- **Promotion page:** name and dates come from `GET /admin/promotions/paging`, because there is no request for one promotion.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Menu, top bar, access, courses | 1 to 12, 16 to 19 |
| 2 | Course check, buttons in the editor | 20 to 28 |
| 3 | Reviews, orders | 29 to 37 |
| 4 | Dashboard, account settings | 13 to 15, 56 |
| 5 | Coupons, promotions | 38 to 44 |
| 6 | Categories, students, staff | 45 to 55 |

All need PR 1. PR 4 also needs PR 3, because it links to the waiting reviews. In PR 1, "Review" and "Open" lead to the editor, which keeps its buttons until PR 2. Rules 5 to 12 and 57 to 59 count for all.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`, at 360px, 768px and 1280px, in both languages. Name in the pull request everything you could not try. `npm run typecheck`, `npm run lint` and `npm run build` pass for every pull request.

**Every pull request**

- [ ] Its pages look like the design at all three widths. No page has a sideways scroll at 360px.
- [ ] No English text is left on its Vietnamese pages, except what people wrote.
- [ ] Everything can be used with the keyboard only. Errors and messages are read out by screen readers.
- [ ] With the API stopped, every part shows an Alert with "Try again" or a message, and typed text stays.
- [ ] Reload and back keep search, filter and page.
- [ ] An instructor still has the pages of 005.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] Each filter shows the right courses. The numbers of "In review" and "Edited after check" are right, also while a search is active.
- [ ] A draft, a refused course, one in review, one on sale and an edited one each show the menu of rule 18.
- [ ] Taking a course off sale without a reason sends nothing. With one, the course is in "Not on sale" and shows the reason.
- [ ] An instructor who opens `/admin/orders` gets "No access".

**PR 2**

- [ ] Every video, text, question, right answer and explanation of a course can be seen. "Next" reaches the last item.
- [ ] Approving puts the course on sale. Refusing shows the reason to the instructor.
- [ ] The editor has no button to approve or refuse, and its link opens the check page.
- [ ] Without sections, the page says so and doesn't break.

**PR 2: two things at the same time**

- [ ] An instructor edits a lesson of a course on sale while the check page is open: "Mark as checked" is refused, the Alert appears, and the page still shows the old text. After "Load the new version", it works.
- [ ] The instructor cancels the submission while the page is open: "Approve" says that the status has changed, and the page shows "Draft".
- [ ] Two admins approve the same course: the second one gets a message or the same result, and the course is on sale once.

**PR 3**

- [ ] Approve, refuse, hide and approve again work, and the student sees the last reason.
- [ ] Part of an order ID, and "From" after "To", each give an error, and nothing is sent.
- [ ] With "From" and "To" on the same day, orders at 00:05 and 23:55 of that day appear, in the time zone of the account.
- [ ] An order with a promotion and a coupon shows both prices, and the total is right.
- [ ] A paid order can't be cancelled.

**PR 3: two things at the same time**

- [ ] A student edits a review while an admin reads it: "Approve" approves nothing and shows the new text.
- [ ] Another admin refuses it first: "Approve" approves nothing and shows the new status.
- [ ] An order is paid while the cancel dialog is open: cancelling says that it can't be cancelled anymore, and the list shows "Paid".

**PR 4**

- [ ] Each number of "Waiting for you" is the same as the number of rows in the list it opens. With nothing waiting, it says so.
- [ ] If only one of the three requests fails, the Alert appears, and the numbers and the chart below still work.
- [ ] The numbers and both Excel files match for a year and for one month.
- [ ] Changing language and time zone changes the pages without signing in again.

**PR 5**

- [ ] A planned, an active, a used up and an ended coupon each show the right status.
- [ ] "End now" ends a coupon. A student can't use it anymore. Code, discount and limit are the same as before.
- [ ] A coupon and a promotion saved without a change keep their exact times, also when the browser and the account have different time zones.
- [ ] `save20` and `SAVE20` can't both exist, and the error is at the field.
- [ ] A promotion with courses can't be deleted. After removing them, it can.
- [ ] New dates that overlap with another promotion of the same course give a message, and the form stays open.

**PR 5: two things at the same time**

- [ ] A coupon is used for the first time while an admin deletes it: the message says to end it instead.
- [ ] Two admins assign the same course to two overlapping promotions: the second one gets a message, and the list is loaded again.
- [ ] A double click on "Create coupon" creates one coupon.

**PR 6**

- [ ] With more than 50 categories, all are shown, each once and below its parent.
- [ ] Renaming a subcategory keeps its parent. Hiding a parent shows its subcategories as "Hidden".
- [ ] A category with courses can't be deleted, and the message says why.
- [ ] A deactivated student and a deactivated instructor are signed out in their browser. After "Activate", they can sign in again.
- [ ] Saving a staff account keeps photo, language and time zone.
- [ ] An instructor with a course can't be deleted, and the message says to deactivate.

**PR 6: two things at the same time**

- [ ] One admin deactivates an account while another edits its name: after saving, it is still deactivated.
- [ ] Two admins create a category with the same name: the second one gets the error at the field.
- [ ] A category is deleted in one tab and edited in another: saving says that it no longer exists.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **The instructor's name is in the course list** (rule 17). The design shows it only on the check page, but today's list has it, and admins see courses of everybody.
2. **"Preview" is not in the admin's menu,** as in the design, because the check page shows the content. It stays in the editor.
3. **"Refuse" works even if the course has just changed** (rule 27). The API allows it, and nothing goes on sale by it.
4. **An edit by an admin also counts as "Edited after check".** The API doesn't distinguish who edited.
5. **Approving a review can still miss an edit in the same second** (rule 29). It can also ask to read a review again that only moved to another page. Only a new check in the API would exclude both.
6. **Two admins edit the same coupon, promotion or category:** the last one who saves wins. The API has no check for it.
7. **A coupon's status can be wrong by minutes** if the clock of the admin's computer is wrong. The API decides whether it can be used.
8. **New Vietnamese words:** Waiting for you = Đang chờ bạn, Edited after check = Sửa sau khi duyệt, Not on sale = Chưa bán, Take off sale = Gỡ khỏi trang bán, Mark as checked = Đánh dấu đã kiểm tra, Refuse = Từ chối, Used up = Đã hết lượt, Planned = Sắp diễn ra, Staff = Nhân viên. If the website already has a word, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
