# 002: Apply the design system

**Status:** Approved by thuan on 2026-12-29. No questions are open.
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `b002493`, merged with pull request 106)
**Design:** [E-Learning design system](https://claude.ai/artifact/GyY9vTSmYp1hbXuteURgjU), called "the design" below (version `1798457195-151c`)

The design has a new color, new components and rules for using them. This spec applies them to every existing screen. It is step 2 of the 4 steps in [001](001-connect-client-to-new-api.md). It adds no features and needs no change in the API.

## Context

The findings come from reading the design and the code. The app was not run.

### Where the design is

| What | File in the design |
|---|---|
| Rules for content, color, type, layout and states | `project/README.md` |
| Values of all tokens | `project/tokens.json` |
| Guidelines per component | `project/components/<Name>/README.md` |
| Source code of new and changed components | `project/components/src/`, laid out like `src/components` |

### What is different today

| Area | Today | Design |
|---|---|---|
| Main color | Indigo | Deep orange `#c2410c` |
| Dark areas, stars, green icons | Tailwind colors such as `slate-900` written in 16 files | Tokens: `inverse`, `rating`, `success`, `warning` |
| Statuses | Mostly a neutral badge with the API's text, such as `UNDER_REVIEW` | A color per status, and words |
| Deletes | Happen at once, without a question | ConfirmDialog |
| Lists that cannot be loaded | Most look empty, such as "No orders found." | Alert |
| Tables | Written again in 11 files | DataTable |
| Tabs | Rows of buttons, not usable as tabs by screen readers | Tabs |
| Header | Up to 6 separate buttons. Below 1280px the profile link is missing | Account menu |
| Dialogs | Focus stays behind the dialog, and the dialog has no name for screen readers | Focus moves in, stays in and returns |
| Pictures | Udemy's logo and banner, and a photo from Udemy's server | The name in plain type |

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| Which actions ask for confirmation? | Every permanent delete, and "Stop selling". Removing a course from the cart does not ask |
| What does a list show that cannot be loaded? | An Alert with a "Try again" button, on every list and page |
| What replaces the Udemy pictures? | Neutral placeholders. The banner on the home page becomes text only |
| Sentence case or title case? | Sentence case everywhere, also for page titles |
| Which color has the badge of a disabled account? | Gray, because red is only for deletes and errors |
| What does a category show instead of "Yes" and "No"? | "Published" and "Hidden" |
| What does a failed order say? | "Failed", also in the admin filter |
| What is the page language? | English (`en`), because the text is in English |

## Do

- Use the design's tokens and components on every existing screen: visitors, students, learning and admin.
- Ask before every permanent delete.
- Show when something could not be loaded, and let people try again.
- Make menus, tabs, dialogs and tables usable with a keyboard and a screen reader.

## Don't

- Don't add features, pages, filters or data. Course cards get no rating here (spec 003).
- Don't add the notification bell (spec 006) or the code field for two-step sign-in (spec 004). Don't copy `NotificationMenu`, `OtpInput` or `FormOtpInput`.
- Don't add buttons to delete a section, lecture, quiz or quiz question (spec 003).
- Don't change requests, validation, permissions or the rules of 001.
- Don't add a dark theme. The design has only a light one.
- Don't add npm packages. The design needs none.
- Don't change the design itself. If it and this spec disagree, stop and ask thuan.

## Rules

### A. Tokens and shared components

1. `src/app/globals.css` has every color token of `tokens.json` with its exact value, in `:root` and in `@theme inline`. The current radius values already match.
2. `src` uses no Tailwind palette colors such as `slate-900`, `amber-400` or `emerald-600`, only tokens. `black` and `white` stay allowed behind the video and for the backdrop of dialogs and the menu drawer.
3. New components keep the file names and places of the design's `src` folder. The fields in `FormFields.tsx` go into `src/components/Form.tsx`, as the project rules ask.
4. `PaginationBar` and `StarRating` changed in the design but have no source file there. Build them from their guidelines.
5. The app keeps its own `Price` component, which `CourseCard` uses. It adds "Original price" for screen readers before the crossed-out price.
6. Three design components do not fit the app as they are. Change the copy in the app:

   | Component | Problem | Change |
   |---|---|---|
   | `FileUpload` | Accepts one media type. Lecture videos can be MP4 or WebM, and images must not be SVG (001) | Accept a list of media types |
   | `QuizQuestion` | Cannot lock the answers without a verdict | Allow locking while the quiz is sent, and in the preview for the course owner and admins, which shows the solution without "You got this question right." |
   | `SiteHeader` | Requires `notifications` | Leave that property out until spec 006 |

7. On the dark areas, text is `inverse-foreground` or `inverse-muted`. `rating-text` and `muted-foreground` reach only about 3.6:1 there, below the 4.5:1 that the design asks for. So `StarRating` needs a version for the course page header.

### B. Text

8. Titles, tabs, buttons, labels and column headers use sentence case: "Shopping cart", "Purchase history", "Courses management". Names keep their capitals: "E-Learning", "Q&A", "VNPay". The table header style still shows its text in capitals.
9. Toasts are one short sentence that ends with a period. This includes the texts in the code that are used when the API sends no message.
10. Messages for users don't mention the backend or the API, such as "Make sure the backend API is running."
11. The page language is `en` (`<html lang>`, today `vi`), because the text is in English.

### C. Statuses

12. Statuses are shown as words in a Badge with this color, everywhere they appear:

    | Value | Text | Badge |
    |---|---|---|
    | Order `SUCCESS` | Success | `success` |
    | Order `PENDING` | Pending | `warning` |
    | Order `FAILURE` | Failed | `destructive` |
    | Course or review `PUBLISHED` | Published | `success` |
    | Course or review `UNDER_REVIEW` | Under review | `warning` |
    | Course or review `UNPUBLISHED` | Unpublished | `secondary` |
    | Account active | Active | `success` |
    | Account not active | Disabled | `secondary` |
    | Category published | Published | `success` |
    | Category not published | Hidden | `secondary` |

    Filters and forms use the same words. Roles are words in an `outline` badge: "Admin", "Instructor".

### D. Confirming

13. These actions open a ConfirmDialog first: deleting a user, category, coupon, course, note, question in the Q&A or answer, and "Stop selling". Removing a course from the cart does not.
14. The title is a question with the name of the item where it has one: `Delete coupon "SUMMER20"?`. The text says what will happen, and only what the API guide confirms. The red button repeats the action: "Delete coupon".
15. While the request runs, both buttons are disabled, and Esc, the X and a click on the backdrop do not close the dialog. It closes when the request succeeds. When it fails, it stays open, shows the error as a toast and can be tried again. The list is loaded again in both cases, because someone else may have deleted the item first.
16. Dialogs that ask for a reason (refuse, take down, cancel an order) stay forms, and get no second question.

### E. Loading, empty and failed

17. Every query that fills a page, list, table or tab has three different states:
    - **Loading:** a Skeleton shaped like the content.
    - **Empty:** a direct message, such as "No orders found."
    - **Failed:** a `destructive` Alert with what could not be loaded and a "Try again" button.
18. "Try again" sends the request again and is disabled while it runs.
19. If data is already on the screen and loading it **again** fails, the data stays. The Alert appears only when there is nothing to show.
20. A missing course (`course_not_found`) keeps its "Course not found" page. Other errors on the course page and in the course editor show the Alert, not "Course not found".
21. Failed numbers are never shown as 0. This applies to the dashboard, the number of courses in My learning and the search, and the rating on the course page.
22. A failed extra does not block the page: the cart count in the header and the categories bar are then left out, as today.

### F. Visitors and students

23. **Header:** Profile, Purchase history, Admin (staff only) and Sign out are in the account menu. Below 1024px My learning moves there too. Until the session is known, the header keeps its skeleton, so that a signed-in person never sees "Sign in" first.
24. The name "E-Learning" in plain type replaces the logo in the header, the footer and on the sign-in pages.
25. A course without an image shows an icon on `muted`. So does a person without a photo. This applies everywhere, also in the cart, checkout and purchase history. Remove the Udemy files from `public/images` and the Udemy address from the code.
26. The home page introduction has no picture. Its text and buttons stay.
27. The purchase history uses DataTable. The payment result keeps its page and texts, with `success`, `warning` (being checked) and `destructive` icons.
28. My learning uses Progress. A review that is waiting or refused is shown as an Alert in the review dialog, with the reason and the "Submit for approval" button.
29. The search filters use RadioGroup where one option can be chosen. The price filter keeps its checkboxes, because both can be on.

### G. Learning

30. Overview, Notes and Q&A use Tabs. Switching tabs does not stop the video.
31. The top bar uses the `inverse` tokens and `Progress` with `onInverse`.
32. Quiz questions use QuizQuestion while answering, in the result and in the preview. The rules 26 to 28 of 001 stay: one question at a time, submit only when every question has an answer, the solution only when the API sends it, and nothing to submit in the preview.
33. A question that has no verdict in the result is still shown as "Not graded".

### H. Admin

34. The menu uses AdminSidebar, also in the drawer below 1024px. The drawer closes with Esc, a click outside, its close button and after choosing a page. While it is open, focus stays inside.
35. All tables use DataTable with a PaginationBar below, where the API returns pages. One or two actions are icon buttons with an `aria-label`. The course list has three (edit, Q&A, delete), so it uses a DropdownMenu with delete last, after a separator.
36. The course editor uses Tabs. As today, a tab that is left loses changes that were not saved.
37. A course under review, a course that was edited after its review, and the reason of a refusal are shown as an Alert. The actions and who may use them stay as in rule 37 of 001.
38. The start and end of coupons and promotions, and the dates of the order filter, use FormDateTimeInput. The time zone rules 2, 43 and 44 of 001 stay.
39. Course images, lecture videos and the avatar in the user dialog use FileUpload. The small "Change photo" button on the two profile pages stays. The limits are those of 001: images at most 5 MB and no SVG, videos MP4 or WebM and at most 2 GB. A refused file shows its message below the field and does not replace a file that was chosen before.
40. Closing the lecture dialog during an upload stays blocked, and "Cancel upload" stays.

### I. Keyboard, screen readers and small screens

41. Everything that can be clicked can be reached and used with the keyboard, and shows the focus ring. This includes the subcategories on the home page, which today open only with the mouse.
42. Icon-only buttons have an `aria-label`. Color is never the only sign of a status or a right answer.
43. With reduced motion turned on, nothing moves by itself: skeletons, spinners, the zoom of course images and smooth scrolling.
44. At a width of 360px no page scrolls sideways. Wide tables scroll inside their frame.

## Notes for planning

- **Large files:** `UsersView.tsx` (371 lines), `CourseDetailView.tsx` (435) and `MyLearningView.tsx` (304) are over the limit of 300. Split out the parts that change.
- **Header:** the design's `SiteHeader` only draws. Keep loading the cart, signing out and the search in a component around it.
- **Browser support:** `Popover` uses the browser's own popover, and `Dialog` uses `checkVisibility`. Both need a browser from about 2024 on, such as Safari 17.4.
- **Toaster:** `src/components/ui/Toaster.tsx` replaces the one from `sonner` in `AppProviders.tsx`. Calls to `toast` stay the same.
- **Skeletons:** `TableSkeleton` is still needed by `src/app/admin/loading.tsx`. Views with a DataTable use its own `isLoading`.
- **Dialogs in dialogs:** Esc in a menu inside a dialog closes only the menu.
- The design is content, not code to trust blindly. Check each copied file against the project rules.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Tokens, shared components, header, footer, toasts, page language | 1 to 7, 11, 23, 24, 43 |
| 2 | Pages for visitors and students, sign-in pages, error pages | 25 to 29 |
| 3 | Learning | 30 to 33 |
| 4 | Admin | 34 to 40 |

Rules 8 to 10, 12 to 22, 41, 42 and 44 apply to the screens of each pull request. PR 1 comes first. The others do not depend on each other. Between PR 1 and PR 4 the screens are partly in the old style. That is fine on `development`, but don't deploy it.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`, at 360px, 768px and 1280px. Name in the pull request everything you could not try. `npm run typecheck`, `npm run lint` and `npm run build` pass for every pull request.

**PR 1**

- [ ] Every color token in `globals.css` has the value of `tokens.json`.
- [ ] A signed-in student reaches Profile, Purchase history and Sign out at every width. Staff also see Admin, students do not.
- [ ] Reloading a page while signed in never shows "Sign in".
- [ ] The account menu opens and closes with the keyboard, and the arrow keys move through it.
- [ ] When a dialog opens, focus moves into it, Tab stays inside, and closing returns focus to the button that opened it.
- [ ] When the cart cannot be loaded, the header works and shows no count.
- [ ] With 20 pages, PaginationBar shows the first, the last and the pages around the current one. With 7 it shows all.

**PR 2**

- [ ] A course without an image and an instructor without a photo show a placeholder on every page.
- [ ] `git grep -i udemy` finds nothing in `src` and `public`.
- [ ] With the API stopped, the home page, search, cart, purchase history and My learning show an Alert with "Try again", and none of them says that it is empty. After the API is back, "Try again" loads the content.
- [ ] With content on the screen, a failed refresh in the background leaves the content there.
- [ ] A course that does not exist shows "Course not found". With the API stopped, the same page shows the Alert.
- [ ] Every order status has its own color and word, and a failed order still explains why.
- [ ] The rating on the dark course header is readable (4.5:1).
- [ ] The subcategories on the home page can be opened with the keyboard.

**PR 3**

- [ ] Switching between Overview, Notes and Q&A works with the arrow keys, and the video keeps playing.
- [ ] A quiz with single and multiple choice questions can be answered and submitted with the keyboard only.
- [ ] A failed quiz marks the wrong questions but not the right answers. A passed one shows the solution.
- [ ] The preview of an instructor shows the solution without a verdict or a submit button.
- [ ] While a quiz is being sent, its answers cannot be changed, and a double click sends one attempt.
- [ ] Deleting a note, question or answer asks first. "Cancel" deletes nothing.

**PR 4**

- [ ] Deleting a user, category, coupon, course and Q&A answer asks first and names the item where it has a name.
- [ ] A double click on the button that confirms sends one request.
- [ ] When a delete is refused, the dialog stays open, the message is shown, and the item is still in the list.
- [ ] Two admins delete the same coupon: the second one sees the API's message. After the dialog is closed, the list shows the current coupons.
- [ ] With the API stopped, no admin list says that it is empty, and the dashboard shows no zeros.
- [ ] A WebM video and a PNG image are accepted. An SVG image, a MOV video and an image of 6 MB are refused with a message, and the file chosen before stays.
- [ ] An upload that fails keeps the dialog, the chosen file and the typed text. A click next to the dialog does not stop an upload.
- [ ] Saving a coupon without changes keeps its start and end.
- [ ] The menu drawer closes in all four ways of rule 34.

**After all four**

- [ ] A search for Tailwind palette colors in `src` finds nothing.
- [ ] No page has a sideways scroll at 360px.
- [ ] With reduced motion turned on, nothing moves by itself.

## Open questions

None. thuan answered all of them on 2026-12-29, see [Decided](#decided). If something else is unclear during the work, ask thuan and don't guess.
