# 003: Shop pages

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `3902610`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, called "the guide" below

The pages where people find and buy a course get the layout of the design, on phones and computers. The website also gets its second language, Vietnamese. This is the first spec of the [plan](000-plan.md) that follows the screens. It needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and parts of the API's source. No app was run.

### Pages

| Page | Address | Screens in the design (`project/`) |
|---|---|---|
| Header | every page with the shop header | `Header`, `Header-visitor`, `Header-cart`, `Header-mobile` |
| Home | `/` | `Main`, `Home-visitor`, `Home-categories`, `Home-mobile` |
| Search | `/courses/search` | `Search`, `Search-mobile`, `Search-filters-mobile`, `Search-empty` |
| Course | `/courses/{id}` | `Course`, `Course-mobile`, `BuyBox`, `Buy-states` |
| Cart | `/cart` | `Cart`, `Cart-mobile`, `Cart-refused`, `Cart-empty` |
| Checkout | `/payment/checkout`, `/payment/checkout/course/{id}` | `Checkout`, `Checkout-mobile`, `Checkout-changed` |
| Payment result | `/vn-pay-callback` | `Payment`, `Payment-mobile`, `Payment-states` |
| Purchase history | `/purchase-history` | `Orders`, `Orders-mobile`, `Orders-empty` |

The layout for phones is in `project/screens.css`.

### Where the design and the API differ

| Design | API | This spec |
|---|---|---|
| Course page: the instructor's rating, students and number of courses | Always 0 | Left out |
| Course page: "More from Minh Tran" | Always an empty list, and no public search by instructor | Left out |
| Home: "11 of 24 lessons done" | Only a percentage | The percentage |
| Purchase history: the instructor of each course | Not in an order | Left out |
| "A promotion ended after you opened this page." | The reason for a new total is not given | A text without a reason |
| "Your courses are still in the cart" after a failed payment | Not true after "Buy now" | Only shown when it is true |

### Languages today

- All texts are English and written inside the components.
- The website does not send `Accept-Language`, so new accounts are English and get English emails.
- Dates are formatted for Vietnam on English pages, with a Vietnamese month: "18 thg 12, 2026".

## Decided

| Question | Decision |
|---|---|
| Which languages? | English and Vietnamese, starting with this spec. thuan checks the Vietnamese texts |
| How does the level filter work? | Checkboxes that can be combined, with an exact match. "Beginner" does not include courses for all levels |
| What does a card show for a course without published reviews? | No rating line |

## Do

- Build the pages above like the design, at every width.
- Put every text of these pages, their messages and error texts into both languages.
- Add the level filter and show ratings in course lists.

## Don't

- Don't add the bell (009), bank transfer (008) or the line "Certificate when you finish everything" (011). The line "Certificate of completion" on today's course page goes away until 011.
- Don't change the sign-in pages, My learning, the profile, lessons or the admin area. They come in 004 to 006.
- Don't translate what people wrote: course titles, categories, descriptions, reviews.
- Don't show the numbers and lists that the API always returns as 0 or empty.
- Don't add a "Pay again" button to the purchase history. The design has none.
- Don't add sorting, or filters other than those in rule 23.
- Don't change the API and don't add npm packages.

## Rules

### A. Languages

1. The website is in English or Vietnamese. The address of a page is the same in both.
2. The language is, in this order: the one stored in the browser's cookie, the first supported one of the browser's settings, English.
3. The language menu in the header offers "English" and "Tiếng Việt". Choosing one changes the page at once. Typed text, filters, the coupon and the position on the page stay.
4. For signed-in people the choice is also saved in the account, because emails use it. If saving fails, the language does not change and a message says so.
5. At sign-in the language of the account replaces the one in the cookie. After signing out, the page keeps its language.
6. Every request to the API has the page's language in `Accept-Language`, including registration.
7. `<html lang>`, the page title and texts for screen readers follow the language.
8. A page that is not translated yet stays completely in English below the translated header, and its content is marked with `lang="en"`. An error text that comes directly from the API can still be Vietnamese there.
9. Prices and dates look the same in both languages: "199.000 ₫", "18/12/2026" and "18/12/2026, 19:42". This changes the dates on all pages. Ratings are "4.5" in English and "4,5" in Vietnamese. Lengths are "4h 20m" and "4 giờ 20 phút".
10. These words are used everywhere:

| English | Vietnamese | English | Vietnamese |
|---|---|---|---|
| Course | Khóa học | Beginner | Cơ bản |
| Section | Phần | Intermediate | Trung cấp |
| Lesson | Bài học | Expert | Nâng cao |
| Shopping cart | Giỏ hàng | All levels | Mọi trình độ |
| Checkout | Thanh toán | Paid (order) | Đã thanh toán |
| Free | Miễn phí | Waiting for payment | Chờ thanh toán |
| Coupon | Coupon | Being checked | Đang kiểm tra |
| Purchase history | Lịch sử mua hàng | Not paid | Chưa thanh toán |

### B. Header and footer

11. From 768px the header has the "Categories" button, the search field, the language menu, and for students My learning (from 1024px, below that in the account menu), the cart and the account menu. Visitors see "Sign in" and "Get started".
12. "Categories" opens one menu: parents on the left, the children of the chosen parent on the right, and "View all" for the parent. It replaces the category bar on the home page.
13. Below 768px a menu button opens the categories as a list that unfolds, and the language. The search is a button.
14. The cart button shows the number of courses to buy, without those saved for later. With a mouse or the keyboard it also opens a panel with these courses, "Total before coupon" and "Go to cart". A tap opens the cart page.
15. The panel counts only courses that can be bought. An empty cart says "Your cart is empty." with "Find a course". If the cart cannot be loaded, there is no number and no panel.
16. Admins and instructors see "Admin" in the account menu, and no cart, My learning or purchase history, because the API refuses these to them.
17. Esc, a click outside and opening another page close every panel. Esc puts the focus back on its button.
18. If the categories cannot be loaded, the menu shows an Alert with "Try again". The rest of the header works.
19. The footer shows "Sign in" and "Sign up" only to visitors.

### C. Home, cards and search

20. Students with an unfinished course see "Continue where you stopped": the last used course below 100%, its progress and "Continue". Up to four more follow under "Your other courses", with their progress or "Completed", and the link "My learning". If all courses are completed, only "Your other courses" is shown.
21. Everybody else sees the welcome text "Learn one lesson at a time, and see how far you have come". "Get started" is only for visitors. Nothing of rule 20 or 21 is shown until it is known who is signed in. Then follow "Best sellers" and the courses of the first category.
22. A course card and a search result show level, title, instructor, rating, length, number of lessons and price. The rating has one decimal, the stars and the number of reviews. With `rating_count` 0 there is no rating line. `total_lectures` includes quizzes, so the word is "lessons", never "lectures".
23. The search has these filters. They are combined, and each is in the address, so links and the back button keep them.

| Filter | Choices | Address |
|---|---|---|
| Subcategory, only inside a category | One child category | `categoryName` |
| Rating | Any, 4.5, 4.0, 3.5 or 3.0 and up | `ratingStar` |
| Level | Any number of Beginner, Intermediate, Expert, All levels | `level`, repeated |
| Price | Any, Paid, Free | `free` |

24. Changing a filter goes back to the first page. Every active filter has a chip that removes it, and "Clear all" removes all filters but keeps the search word and the category.
25. Unknown values for level, rating or price in the address are ignored and not sent. `free=true&free=false` counts as Any.
26. Below 1024px the filters are behind a "Filters" button with the number of active filters. Changes apply at once, and "Show 12 courses" closes the filters.
27. No result says "No courses found", "Try another word, or remove a filter." and "Clear filters", which does the same as "Clear all". Without active filters the button is left out.
28. Lists can be up to 5 minutes behind the course page, for ratings and prices. No text explains it.

### D. Course page

29. The order is as in the design: breadcrumb, title, rating, level, instructor and date; then what you'll learn, course content, requirements, description, audience, instructor with photo and name, reviews. Empty parts are left out.
30. The breadcrumb links to the search for each category. The names come from the category list with `category_id`, because splitting the API's `breadcrumb` breaks names with a hyphen. If the category is not in that list, there is no breadcrumb.
31. The rating at the top and in the reviews comes from the course (`average_rating`, `rating_count`) and links to the reviews.
32. The first section is open. "Open all" and "Close all" change all sections.
33. The buy box has these states. Until the cart and the student's courses are known, it shows a placeholder instead of the buttons.

| State | Shows |
|---|---|
| Paid | Price, "Add to cart", "Buy now", coupon |
| In the cart | The same with "Go to cart" |
| Free | "Free", "Enroll for free" |
| Owned | "You own this course", "Go to course" |

34. Below 1024px a bar at the bottom shows the price and the first button of the buy box all the time. It never covers the end of the page or a message.

### E. Cart and checkout

35. The cart has three groups: "2 courses to pay for", "Can't be bought" with the reason per course and "These courses don't count in the total.", and "Saved for later". Empty groups are left out, except the first, which then says "Nothing to pay for right now."
36. The total shows Original price, Promotion, Coupon and Total. Lines without a discount are left out. The coupon is calculated per course and rounded down, as the guide says.
37. The coupon of the cart is in the address (`couponCode`), so reloading, "Change the cart" and the back button keep it. A coupon that is no longer valid is not counted, and its field says why.
38. Checkout names VNPay as the payment method. The list of banks goes away: people choose their bank on VNPay's page. The page says "After ordering, you have 15 minutes to pay."
39. The button says "Pay 493.200 ₫". With a total of 0 it says "Complete order", and no payment page opens.
40. If the API refuses the order, an Alert says "Your order was not placed" and why. After the cart checkout it is shown in the cart, after "Buy now" on the checkout page. The prices are loaded again. A refused coupon is removed.
41. If the total of the order differs from the one shown, "The total has changed" shows both totals and each course with a new price. "Don't pay" closes it, loads the prices again and shows "Nothing was paid".
42. If the payment page cannot be opened after ordering, the same Alert "Nothing was paid" is shown, with the reason.
43. A double click places one order.

### F. Payment result and purchase history

44. The payment result has these states:

| State | Title | Buttons |
|---|---|---|
| Checking | Confirming your payment | None |
| Success | Payment received | Go to My learning, Purchase history |
| `payment_failed` | Payment failed | Back to the cart, Purchase history |
| `payment_under_review` | We are checking your payment | Purchase history |
| Any other error | We could not confirm this payment | Purchase history, Back to home |

"Back to the cart" and "Your courses are still in the cart" are shown only when the cart has courses to pay for. The last two states say not to pay again before the purchase history shows the result.

45. Orders have the tabs All, Paid, Waiting and Not paid:

| API | Badge | Tab |
|---|---|---|
| `SUCCESS` | Paid | Paid |
| `PENDING` | Waiting for payment | Waiting |
| `FAILURE` with `UNDER_REVIEW` | Being checked | Waiting |
| `FAILURE`, all others | Not paid | Not paid |

46. An order opens in place and shows its courses, what was paid for each, the coupon and the order number. All orders are closed at first. The reason of rule 47 is visible without opening.
47. An unpaid order gives its reason, with a text per `failure_code`. A waiting one says "Not paid yet. An order ends by itself 15 minutes after it was placed."
48. A tab without orders says "No orders here." Without any order, the page says "No purchases yet" with "Find a course" and shows no tabs.

### G. Loading and errors

49. A part that cannot be loaded shows an Alert with "Try again", never an empty state. Loading shows a skeleton. This is as in [002](002-apply-design-system.md).

## Notes for the implementation

- **Languages without a package:** one file per language in `src/i18n/`, and the English one gives the type. Then a missing Vietnamese text fails `npm run typecheck`. Next's own guide puts the language into the address. Don't follow it here, because of rule 1.
- **The root layout reads the cookie,** so all pages are rendered per request. Check the build output for pages that were static before.
- **The cookie is written in one place:** `setUserCookie` runs at every sign-in and after every profile change. Visitors need one small route for their choice.
- **Rule 8** is one provider with English texts around the pages that are not translated. Specs 004 to 006 remove it page by page.
- **`getApiErrorMessage`** has its texts in `src/types/api.ts` and is called outside of components too. It needs the language.
- **Saving a language for staff** uses `PUT /admin/users/{id}`, which needs the whole profile. `saveMissingTimeZone` in `authApi.ts` already does this. Share it instead of writing it twice.
- **Categories and the cart** are needed by the header and by features. Move their queries to `src/hooks/`. Features must not import each other.
- **`OrderStatusBadge`** is also used by the admin orders. Leave its words there until 006.
- **Reviews:** the API now returns only published reviews, so the filter in `CourseReviews.tsx` can go.
- **File size:** split `SiteHeader`, `CourseSearchView`, `CatalogHome` and `CheckoutView`, so no file gets above 300 lines.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Languages, header, footer | 1 to 19 |
| 2 | Cards, home, search | 20 to 28 |
| 3 | Course page | 29 to 34 |
| 4 | Cart, checkout, payment result, purchase history | 35 to 48 |

PR 1 comes first. The others need it, but not each other. Each one translates its own pages.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`, at 360px, 768px and 1280px, in both languages. Name in the pull request everything you could not try. `npm run typecheck`, `npm run lint` and `npm run build` pass for every pull request.

**Every pull request**

- [ ] Its pages look like the design at all three widths. No page has a sideways scroll at 360px.
- [ ] No English text is left on its Vietnamese pages, except what people wrote.
- [ ] Everything can be used with the keyboard only.
- [ ] With the API stopped, every part shows an Alert with "Try again", and no part says that it is empty.
- [ ] thuan has checked its Vietnamese texts.

**PR 1: languages**

- [ ] A first visit with a Vietnamese browser is Vietnamese, with a French one English.
- [ ] Changing the language keeps typed text in a form. Reloading keeps the language, and the page never shows the other one first.
- [ ] A student with a Vietnamese account signs in on an English page: the website becomes Vietnamese, and stays so after signing out.
- [ ] A student changes the language, signs out and signs in with another browser: it is the new language.
- [ ] An instructor can change the language, and name, gender and date of birth stay the same.
- [ ] With the API stopped, a signed-in person sees a message and the language stays.
- [ ] An account registered in Vietnamese has `language: "vi"`.
- [ ] My learning is completely in English below a Vietnamese header.
- [ ] No page shows a Vietnamese month such as "thg 12".

**PR 1: header**

- [ ] The categories can be used by touch, mouse and keyboard. Esc closes them and returns the focus.
- [ ] A course saved for later is not in the number of the cart. A course that is no longer on sale is in neither the number nor the total.
- [ ] Adding a course on the course page changes the number without a reload.
- [ ] An admin sees no cart, and the website sends no cart request for them.

**PR 2**

- [ ] A visitor, a student without courses, one with an unfinished course and one with only completed courses each see the start of rules 20 and 21. A signed-in student never sees the visitor's text first.
- [ ] A course with 2 published reviews of 4 and 5 stars shows 4.5 and (2). One without published reviews has no rating line.
- [ ] Beginner and Expert together show the courses of both levels and no others. They work together with word, category, rating and price.
- [ ] On page 2, changing a filter goes to page 1. The back button returns to page 2 with the old filters.
- [ ] `?level=Wrong&level=Expert` shows only Expert. `?ratingStar=x&free=y` shows all courses and no error.
- [ ] Removing one chip removes only that filter. "Clear all" keeps the search word.
- [ ] No page of the shop shows the text `AllLevel`.

**PR 3**

- [ ] Every state of rule 33 is right, also in the bar on a phone. An owned course never shows "Add to cart" first.
- [ ] A visitor who clicks "Add to cart" signs in and comes back to the course.
- [ ] The breadcrumb of a category with a hyphen in its name leads to its courses.
- [ ] A course without a photo, reviews, requirements or sections has no empty parts.
- [ ] On a phone the bar does not cover the last review button or a toast.

**PR 4: cart and checkout**

- [ ] With 199.000 ₫ and 349.000 ₫ and a coupon of 10%, the total is 493.200 ₫ and equals the order.
- [ ] Reloading the cart and "Change the cart" keep the coupon.
- [ ] A course taken off sale moves to "Can't be bought" and leaves the total.
- [ ] A total of 0 finishes without VNPay.
- [ ] Cancelling at VNPay shows "Payment failed". After "Buy now" with an empty cart, there is no "Back to the cart".
- [ ] The browser's back button from VNPay shows a page that can be used again.

**PR 4: two things at the same time**

- [ ] Another student uses the last coupon while the checkout is open: no order is placed, the cart says why, and the coupon is gone.
- [ ] A course is bought in a second tab while the checkout is open: "Your order was not placed", and the cart lists it under "Can't be bought".
- [ ] A promotion ends while the checkout is open: the dialog shows both totals. "Don't pay" pays nothing, and ordering again works, also with the same coupon.
- [ ] A double click on "Pay" creates one order.
- [ ] An order placed in a second tab replaces the first one, and the purchase history gives that reason.

**PR 4: purchase history**

- [ ] Every status and every `failure_code` has the badge, tab and text of rules 45 and 47.
- [ ] A payment under review is in the tab Waiting and says not to pay again.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **The account's language wins at sign-in (rule 5).** All accounts so far are English, so Vietnamese students have to choose Vietnamese once after signing in. The other way, the browser's choice winning, would let one person on a shared computer change another person's account.
2. **Both languages have the same address (rule 1).** All links stay valid. The drawback: search engines will mostly find the English pages.
3. **Mixed languages until 006 (rule 8).** Between this spec and 006, Vietnamese users see a Vietnamese shop, but English sign-in, learning and account pages.
4. **The choice of a bank goes away (rule 38),** as in the design. Today "NCB" is chosen at first.
5. **Students without a course see the welcome text (rule 21).** The design shows it only for visitors and has no screen for this case.
6. **Admins and instructors see no cart (rule 16).** Today they do, but it cannot work.
7. **The Vietnamese words of rule 10.** Those not in the design's header are mine.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
