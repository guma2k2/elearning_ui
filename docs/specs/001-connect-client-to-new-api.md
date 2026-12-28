# 001: Connect the website to the new API

**Status:** Draft, waiting for thuan's review. The scope and rules 1 to 48 were approved on 2026-12-28. New since then: the question about a changed total (rule 18), answering every quiz question (rule 26), what the course owner and admins see in a quiz (rule 28), rules 49 to 57, and the answers about the 0đ order (rule 18), closing the tab (rule 23), the place of the status actions (rule 37) and the unused env variables (rule 58). No questions are open.
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `248c88f`)
**API:** `guma2k2/elearning_api`, branch `dev` (commit `a4e6b44`)
**API contract:** [`frontend-integration.md`](https://github.com/guma2k2/elearning_api/blob/dev/docs/system-design/frontend-integration.md), called "the guide" below

The API changed in ways that break the current website. This spec makes every existing screen work with the new API and keeps the current look. It is step 1 of 4: the design, applying it to the existing screens, and new screens come later.

## Context

The findings come from reading both repositories. Neither app was run, so confirm each one in the code before changing it.

### How the website talks to the API

- Browser code calls `axiosClient` (`/api/proxy/...`) or `authBffClient` (`/api/auth/...`). Next.js route handlers forward the call to the API.
- `src/lib/backendResponse.ts` unwraps the `{ status, message, data }` envelope and converts keys: `snake_case` from the API becomes `camelCase` in the client, and the other way round for JSON request bodies. **So the API field `discounted_price` is `discountedPrice` in client code.** This spec uses the API names.
- Query parameters are not converted. The API expects them in `camelCase`.
- A failed call has the API error code in `error.response.data.code`. Use `getApiErrorCode` and `getApiErrorMessage` from `src/types/api.ts`.
- The JWT is stored only in an HttpOnly cookie, by `src/lib/authCookies.ts`. A response that contains a new token must therefore go through a route handler in `src/app/api/auth/`, never through `/api/proxy`.

### What is broken today

**Broken** cannot be used. **Wrong** works but shows or saves wrong data. **Missing** means the API has it and the client does not.

#### Students

| Screen | File (in `src/`) | Level | Problem |
|---|---|---|---|
| Course detail | `features/catalog/components/CourseDetailView.tsx` | Broken | Dates are now ISO UTC. `formatDate` throws a `RangeError` and the page crashes |
| Order history | `features/commerce/components/OrderHistoryView.tsx` | Broken | Same crash. Does not show the price paid or why an order failed |
| Learning: video | `features/learning/components/CourseLearningView.tsx` | Broken | `video_id` is now an id, not a URL, so no video plays |
| Learning: quiz | `features/learning/components/QuizPlayer.tsx` | Broken | `POST /learning-quizzes` was removed. `correct` and `reason` are absent until the quiz is finished, so every answer looks wrong |
| Learning: progress | `CourseLearningView.tsx`, `features/learning/api/learningApi.ts` | Broken | Progress is saved only when a video ends. The server counts watched time between saves, so a video lecture practically never finishes |
| Learning: Q&A | `features/learning/components/QuestionsTab.tsx` | Broken | The list is now a page object. The code calls `.map` on it and crashes |
| Profile | `features/student/components/ProfileView.tsx` | Broken | **Every** save is refused, because the form always sends `email` and `password` |
| Checkout of a 0đ order | `features/commerce/api/commerceApi.ts` | Broken | The order needs no payment, but the client still calls VNPay and gets an error |
| Cart, checkout | `features/commerce/components/CartView.tsx`, `CheckoutView.tsx` | Wrong | Totals use the original price and round coupons differently from the API. Courses that cannot be bought are sent too, so the whole order is refused |
| Home, search | `components/CourseCard.tsx`, `features/catalog/components/CourseSearchView.tsx` | Wrong | Shows the original price instead of the promotion price. Shows the duration as raw seconds, such as `330` |
| Registration, password reset | `features/auth/schemas/authSchemas.ts` | Wrong | Accepts 6 characters. The API needs at least 8, and admins can change the rules |
| Login | `features/auth/api/authApi.ts` | Wrong | Expects `internal_error` for an unverified account. The API now returns `account_not_verified`, so the "Verify email" button no longer appears |
| Review form | `features/student/schemas/studentSchemas.ts` | Wrong | Allows empty text and at most 255 characters. The API requires text and allows 2,000 |
| VNPay result | `features/commerce/components/VnPayCallbackView.tsx` | Missing | No clear message while a payment is being checked |

My learning and notes work and need no change.

#### Instructors and admins

All components are in `src/features/admin/components/`, and all calls in `src/features/admin/api/adminApi.ts`.

| Screen | File | Level | Problem |
|---|---|---|---|
| Create a course | `CoursesView.tsx` | Broken | Requires a topic from an API that was removed. Does not send `price` in the `POST` |
| Edit a course | `CourseEditView.tsx` | Broken | Loads `GET /courses/{id}`, which returns only published courses, and only an outline. Saving a lecture from that data can erase its video and text |
| Upload a video | `utils/media.ts`, `CourseEditView.tsx` | Broken | `POST /medias` no longer accepts videos |
| Add a quiz question | `CourseEditView.tsx`, `adminSchemas.ts` | Broken | Does not send `type`. Only one correct answer is possible |
| Approve or refuse a course | `CoursesView.tsx` | Broken | Does not send `content_updated_at` when approving, and does not require a reason when refusing |
| Submit, stop selling | `CoursesView.tsx`, `CourseEditView.tsx` | Missing | Instructors have no button for either |
| Course Q&A | `CourseQuestionsView.tsx` | Broken | Crashes because of the page object and the dates |
| Topics | `TopicsView.tsx`, `app/admin/topics/page.tsx` | Broken | The API was removed |
| Coupons, promotions | `CouponsView.tsx`, `PromotionsView.tsx` | Broken | The date format is refused, so nothing can be saved. No field for the usage limit |
| Orders | `OrdersView.tsx` | Broken | Crashes because of the dates. The date filter is ignored. The ID filter accepts only digits, but ids are UUIDs. The status dialog offers changes the API refuses |
| Statistics | `DashboardView.tsx`, `adminApi.ts` | Wrong | Revenue is 100 times too high (`REVENUE_SCALE`). The table per course and both exports fail |
| Own staff profile | `AdminProfileView.tsx` | Broken | Changing the own email or password here returns `bad_request` |
| Users | `UsersView.tsx` | Wrong | Offers a role change that the API silently ignores |
| Reviews | `ReviewsView.tsx` | Wrong | Refusing without a reason fails |
| Assign a promotion | `AssignPromotionCoursesView.tsx` | Wrong | Says it cannot know which courses are assigned. The API now returns `assigned` |
| Categories | `CategoriesView.tsx` | Wrong | A hidden parent is not in the list of parents, so saving a child can lose its parent |

The student list works and needs no change.

## Decided

| Question | Decision, 2026-12-28 |
|---|---|
| Are email and password changes part of this step? | Yes. Small forms on the profile pages, built with existing components |
| Buttons to delete a section, lecture, quiz, question or answer, and to edit a question? | Later, in step 3 |
| Level filter in the search, and ratings on course cards? | Later, in step 3 |
| What if the total of the order is different from the one shown? | Ask the student before going to VNPay |
| Can a quiz be submitted with unanswered questions? | No. Every question needs an answer |
| Should the password form help students who signed up with Google or GitHub? | No extra text. The API emails them a generated password when the account is created |
| Do the course owner and admins see the correct answers when they preview a quiz? | Yes |
| Who fixes the `Dockerfile`, and when? | It is not fixed for now |
| Where does an admin approve, refuse, recheck or take down a course? | On the course page, not in the list |
| What happens after a 0đ order, while the API still enrolls the student? | Wait for the order to finish, then open My learning |
| Is the video position saved when the tab is closed? | Yes, as far as the browser allows it |
| What happens to the unused env variables? | They are removed from `.env.example` |

## Do

- Make every existing screen work with the new API.
- Show the prices, times and durations that the API returns, in a readable form.
- Let students watch videos, take quizzes and keep their progress as the server counts it.
- Let instructors create a course, upload videos and submit it, and let admins approve or refuse it.
- Let everyone change their own email and password.
- Show a clear message for every error these flows can return.
- Remove topics completely.

## Don't

- Don't change colors, fonts or the layout.
- Don't build SePay, certificates, notifications, MFA setup, the MFA code screen or the list of logged-in devices.
- Don't build admin pages for payment reviews, refunds, payouts, revenue share, password policy or account lockout.
- Don't add a choice of language or time zone, or realtime Q&A over WebSocket.
- Don't add the buttons, filter and ratings that were moved to step 3.
- Don't keep support for the old API.
- Don't change the `Dockerfile`.
- Don't change the API. If the guide and this spec disagree, stop and ask thuan.

## Rules

### A. Shared

1. Every time in a response is ISO 8601 in UTC, for example `2026-12-23T15:20:50Z`, with up to 6 decimals of a second. The client shows it in the browser's time zone.
2. Times that people enter are sent as local time, `yyyy-MM-ddTHH:mm:ss`, without `Z` or an offset (the seconds can be left out). Send the browser's time zone as `timezone` where the API accepts it: coupons, promotions and the admin order list. It is an IANA name from `Intl.DateTimeFormat().resolvedOptions().timeZone`. **Statistics do not accept `timezone`** and use the one saved in the account.
3. Course durations (`total_duration_course`) are a number of seconds and can be `null`. Show them in a readable form, such as `5m 30s` or `2h 10m`.
4. Order ids are UUID strings everywhere: types, requests, filters and the UI.
5. After a login, password or social, if `user.timezone` is `null`, save the browser's time zone once with the profile update: `PUT /students/profile` with `id` and `timezone` for students, `PUT /admin/users/{id}` for staff. The staff endpoint also requires `first_name`, `last_name`, `gender`, `active`, `day`, `month` and `year`, so send the values from the login response. Then update the stored session. If this fails, the login still succeeds and no error is shown.
6. The error codes that the flows in this spec can return have a clear message. Where the API message is already clear, use it. It is needed for `password_policy_violated`, `course_not_ready` and the 429 codes, because it contains details.

### B. Accounts

7. Forms with a new password load the requirements from the public `GET /auth/password-policy`, show them, and check them before sending. They are registration, password reset, own password change, and creating or editing a user as an admin. If the policy cannot be loaded, the form still works and the server decides. The login form does not check the length.
8. A login with `account_not_verified` shows a button to verify the email. `account_disabled` has its own message. Remove the old handling of `internal_error`.
9. A login response can have `mfa_required: true`, with `token` and `user` as `null`. Then the client says that two-step login is not supported on the website yet, and creates no session. This applies to `/auth/login` and `/auth/outbound`.
10. Students change their password with `PUT /students/password` (`current_password`, `new_password`). The response is the same as for a login and has a **new token**. The old one stops working at once. A route handler stores the new token in the cookie, and the student stays logged in.
11. Students change their email in two steps. `POST /students/email/change-request` (`new_email`) sends one code to the old address and another to the new one. `PUT /students/email` (`current_email_code`, `new_email_code`) confirms within 15 minutes. It also returns a **new token**, handled as in rule 10.
12. Staff change their own password with `PUT /admin/users/password` (`current_password`, `new_password`) and stay logged in on this device. They change their own email with `PUT /admin/users/email` (`current_password`, `new_email`). That logs them out everywhere, so clear the session and go to the login page. Both return no content.
13. The profile forms never send `email` or `password` for a student, not even unchanged. The staff profile form sends neither of them, and no `role`.
14. Admins cannot change the role of an existing user. On their own row in the user list, the email and password fields, the active switch and the delete button are hidden.

### C. Buying courses

15. The home page, search, course detail, cart and checkout show `discounted_price`. If it is lower than `price`, also show the original price crossed out. The admin course list and the editor keep showing `price`: `discounted_price` is always `0` in the admin list and in the response of a create or update.
16. A coupon is calculated per course and rounded down, then the results are added up:

    ```
    final_price = discounted_price - floor(discounted_price * coupon_percent / 100)
    ```

17. Cart items have an `availability`. Items that are `OWNED` or `NOT_ON_SALE` stay in the cart with the reason, do not count in the total, and are not sent with the order.
18. After `POST /orders`, which returns the order id, load `GET /orders/user` and find that order. If its `total_price` is `0`, skip VNPay, call `GET /orders/{orderId}/status` every 3 seconds until it is no longer `PENDING`, and then go to My learning. After 30 seconds, go there anyway and say that the course will appear in a moment. If it is different from the total that the student saw, higher or lower, show the new amount and ask before going to VNPay. For example, a promotion may have ended after the page was opened. A student who declines stays on the website and nothing is paid: the order expires by itself after 15 minutes, and the page loads the current prices. Do not decide whether to skip VNPay from the total calculated in the browser, nor from the order status: the API completes a 0đ order in the background, so it can still be `PENDING`.
19. The cart keeps its courses until the order is paid. Reload it after a payment, and remove the text that says that other courses are removed from the cart.
20. When the VNPay callback returns `payment_under_review`, say that the payment is being checked and that the student must **not pay again**.
21. The order history shows `final_price` for each course, and explains `failure_code` for a failed order:

    | `failure_code` | Message to convey |
    |---|---|
    | `PAYMENT_FAILED` | The payment failed or was cancelled. Order again |
    | `EXPIRED` | Not paid within 15 minutes. Order again |
    | `REPLACED` | Replaced by a newer order, or the course was bought with another one |
    | `CANCELLED_BY_ADMIN` | Cancelled by an admin. Contact support |
    | `UNDER_REVIEW` | The payment is being checked. Do not pay again |

### D. Learning

22. The player gets its URL from `GET /lectures/{id}/video`, which returns `{ url, expires_at }`. When the link has expired, get a new one and continue from the same position. Do not reuse a cached link after `expires_at`.
23. Save the position with `POST /learning-lectures` (`lecture_id`, `watching_second`, `finished`):
    - when playback starts, because the first save only stores the position and adds no watched time
    - every 30 seconds while playing
    - on pause, on seek, at the end, and when leaving the lecture
    - when the page is hidden or closed, with a keepalive request, because a normal one can be cancelled. Browsers do not guarantee it, so up to 30 seconds can still be lost
24. The server decides when a lecture with a video is finished: at 90% of its duration. Use `finished` from the response. "Mark complete" appears only for a lecture without a video and sends `finished: true`. A finished lecture cannot be made unfinished.
25. When a course is opened, start at the item in `section_id`, `curriculum_id` and `type` of the learn response, at `second_watched`. All of them can be `null` for an empty course. A lecture and a quiz can have the same id, so always compare `type` too. The sidebar shows the items whose `finished` is `true`. Loading the course data again must not move the student to another item.
26. A quiz shows one question at a time, as today, but no longer checks each answer. The student needs an answer to go to the next question, and can submit only when every question has one. All answers are then sent together to `POST /learning-quizzes/{quizId}/attempts`:

    ```json
    { "answers": [{ "question_id": 1, "answer_ids": [1] }] }
    ```

    The result has `score`, `passed`, `finished`, `correct_count`, `question_count` and `questions`. Show the score, whether it was passed (80 or more), and which questions were right. Each item in `questions` has `question_id` and `correct`, and its `answers` with `correct` and `reason` are present only once the quiz is finished. Show the solution only then. Students can try again as often as they want.
27. Questions have a `type`: `SINGLE_CHOICE` uses radio buttons and `MULTIPLE_CHOICE` uses checkboxes. A quiz without questions cannot be completed (`quiz_not_gradable`), so remove the "Mark quiz complete" button.
28. Only students save progress and submit quizzes. The course owner and admins can open the learning screen as a preview, and those two APIs refuse them. In a quiz, the preview marks the correct answers and shows each `reason` right away. All questions can be opened without answering, and there is no submit button. The data is already in the learn response: for these accounts the API always includes `correct` and `reason`.
29. Q&A lists are pages with `content`. Load more with a button (`pageSize` is at most 50). Limits: title 255, description 5,000 and optional, answer 5,000.
30. A course review requires text of at most 2,000 characters.

### E. Creating and approving courses

31. Remove topics everywhere: forms, types, schemas, query keys, search filter, menu and route. Delete `TopicsView.tsx` and `app/admin/topics/`.
32. `POST /admin/courses` sends `price` for a paid course, and saves all fields. The `PUT` that follows it today is not needed.
33. The editor loads `GET /admin/courses/{id}`. The `PUT` of a course or lecture is a **full update**: a field left out is cleared. So saving a lecture always sends its current `video` (the id from `video_id`) and `lecture_details`, unless the user changed them. For a course, `image: ""` keeps the current image.
34. Videos are uploaded straight to S3:
    1. `POST /admin/videos` with `file_name`, `content_type` and `content_length`. It returns `id`, `upload_url` and `headers`.
    2. `PUT` the file to `upload_url` with every header in `headers`, except `content-length`, which the browser sets itself. Do not send the `Authorization` header or use `/api/proxy`.
    3. `POST /admin/videos/{id}/complete`.
    4. Save the lecture with `video` = `id`.

    Accept only `video/mp4` and `video/webm`, at most 2 GB, and show the progress. An interrupted upload starts again from step 1.
35. A lecture with a video needs a `duration` of at least 1 second. Read it from the chosen file, rounded up. `lecture_details` can have 20,000 characters.
36. A question is sent with its `type`. `SINGLE_CHOICE` has exactly 1 correct answer, `MULTIPLE_CHOICE` at least 2.
37. The owner can submit a course (`POST /admin/courses/{id}/submit`), cancel the submission, and stop selling it (both `POST /admin/courses/{id}/unpublish`). Show only the actions that fit the status:

    | Status | Owner | Admin |
    |---|---|---|
    | `UNPUBLISHED` | Submit | Submit |
    | `UNDER_REVIEW` | Cancel the submission | Approve, refuse with a reason |
    | `PUBLISHED` | Stop selling | Recheck after an edit, take down with a reason |

    An admin who does not own the course cannot call `/unpublish`, and uses `/status` instead. An admin who owns it has the actions of both columns.

    All these actions are on the course page (the editor), because only `GET /admin/courses/{id}` returns the owner (`user.id`). Remove the status button from the course list. The page links to the learning screen (rule 28), where the admin can check the videos and quizzes.
38. A course that is `UNDER_REVIEW` cannot be edited. The editor is read-only then and says why. Remove the text that says that saving a course unpublishes it: an edit of a course on sale is visible at once.
39. `course_not_ready` lists what is missing in its message. Show that message.
40. Approving or rechecking sends `PUT /admin/courses/{id}/status` with `status: "PUBLISHED"` and `content_updated_at`, **exactly the text that was received** with the version the admin looked at: the one loaded on the course page, not the one from the list. While the admin decides, do not replace it silently by loading the course again in the background. Do not parse or reformat it. Leave it out when it is `null`. On `course_content_changed`, load the course again and ask the admin to look again.
41. Refusing or taking down a course, and refusing a review, requires a reason of 1 to 255 characters.

### F. Administration

42. Coupons have an optional `max_uses` (empty means no limit), and the list shows `used_count`. When editing, always send the current `max_uses`, because leaving it out removes the limit. The code has 1 to 50 letters without accents, digits, `-` or `_`.
43. The discount of coupons and promotions is a whole number from 1 to 100. The end must be later than the start, not equal. When editing, convert the stored UTC times to the browser's time zone before filling in the form.
44. The order list is filtered by `from`, `to`, `status` and `orderId` (UUID). Each filter works alone. The old `date` parameter no longer exists. For one day, send its first and last second.
45. Admins can only cancel a `PENDING` order: `PUT /admin/orders/{id}/status` with `status: "FAILURE"` and a required `reason`. Show `failure_code` and `reason_failed` in the list.
46. Revenue is shown exactly as the API returns it, in VND. Remove `REVENUE_SCALE`. The exports are now `GET /statistic/time/export?year=` and `GET /statistic/course/export?from=&to=`, which return the Excel file.
47. The page that assigns a promotion shows "Assign" or "Remove" depending on `assigned`.
48. The category form keeps a hidden parent. `GET /category/parents` leaves out hidden categories, but `GET /admin/category/paging` includes them. A `PUT` without `parent_id` moves the category to the top level.

### G. Errors and concurrent actions

49. A button that saves, orders, submits or uploads is disabled while its request runs, so a double click sends one request.
50. A failed save keeps what the user typed in the form.
51. Saves of the watching position run one after another, never at the same time. Only the save when the page closes does not wait. A failed one shows no message and does not stop the video: the next save sends the newer position.
52. A request that was already running while a student changes the password or email can come back with `invalid_token`, because it used the old token. It must not log the student out or end the new session.
53. If a course goes off sale, or a coupon ends or is used up, between opening the cart and ordering, the API refuses the whole order. Show the reason and load the cart again. The codes are `course_not_found`, `course_already_enrolled`, `coupon_expired`, `coupon_used_up`, `coupon_already_used` and `coupon_not_found`.
54. `order_expired` and `payment_already_processed` from `POST /payments/vn-pay` tell the student to look at the order history, or to order again.
55. If someone else changed a course first, `invalid_course_status`, `course_under_review` and `course_content_changed` show a message, and the course is loaded again.
56. If an instructor changed the quiz while a student was answering, `question_not_found` and `answer_not_found` show a message, and the quiz is loaded again.
57. If the video upload fails or is interrupted, the lecture keeps its old video, and the user can try again. `video_not_uploaded` from `complete` can be retried without uploading again.

### H. Configuration

58. Remove the five `NEXT_PUBLIC_` variables from `.env.example`: no code reads them. The address of the API stays in the server-side variable that `src/lib/env.ts` checks.

## Notes for planning

- **Dates:** `src/utils/format.ts` is the only place that parses API dates. `toDateTimeLocal` must return the local time of a UTC value, for `datetime-local` inputs. `toApiTimestamp` is no longer needed, because the value of such an input already has the right format.
- **New tokens:** the route handlers for login, outbound login, student password and student email all receive the same kind of response. Put the check for `mfa_required` and the storing of the cookie in one shared helper in `src/lib/`. Forward `getClientHeaders(request)` in the new handlers too, so that the API records the right device.
- **Session:** `authUserSchema` in `src/app/api/auth/session/route.ts` drops unknown fields, so add `timezone` (nullable) and `language`. Cookies from before this change do not have them.
- **`useApplyProfileUpdate.ts`** logs out when the email changed. A profile update can no longer change it, so that branch can go.
- **Uploading to S3:** the project rules forbid ad-hoc HTTP clients in features. Put the upload in `src/utils/media.ts` next to the image upload.
- **Closing the tab (rule 23):** Axios needs its `fetch` adapter for `keepalive`. Put this call in `src/services/`, not in the feature.
- **Images** still use `POST /medias` with `type=IMAGE`, at most 5 MB, no SVG.
- **Rule 52:** `registerUnauthorizedHandler` in `src/providers/AppProviders.tsx` calls `/api/auth/logout` on every 401. That route ends the session of the cookie at that moment, which can already be the new one.
- **Enum table of the guide:** it lists `VIDEO` as a media type, but the API accepts only `IMAGE` and `FILE` there. Rule 34 follows the section about lecture videos, which is right.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Shared code and accounts | 1 to 14, 52, 58 |
| 2 | Catalog and buying courses | 15 to 21, 53, 54 |
| 3 | Learning | 22 to 30, 51, 56 |
| 4 | Creating courses and administration | 31 to 48, 55, 57 |

Rules 49 and 50 apply to every pull request. Rules 1 to 4 change shared types and helpers, so PR 1 also adapts every place that uses them, including coupons and promotions. From PR 1 on, `development` works only with the new API.

## Deployment

- **Deploy the website and the API at the same time.** The old website does not work with the new API, nor the new website with the old one.
- `.github/workflows` builds and pushes the Docker image `elearning-fe` as soon as a pull request into `main` is **opened**, before any merge. So open it only when the API is ready to be deployed.
- **The `Dockerfile` does not fit this project.** It copies `/app/dist` into nginx, but `next build` writes to `.next`, and the website needs a Node.js server for its route handlers. It stays as it is for now, so the website cannot be deployed with this image. It has to be fixed before the deployment.
- Nobody should turn on MFA until the website has the code screen (step 4). They could not log in to the website.
- S3 must allow `PUT` from the website's domain (CORS). It is the `UiOrigin` parameter of `infra/aws/media-storage.yml` in the API repository. Without it, rule 34 fails even with correct code.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`. Name in the pull request every flow you could not try, for example without S3 or VNPay credentials.

**PR 1**

- [ ] No screen crashes on a UTC time, and times are right in `Asia/Ho_Chi_Minh`: `2026-12-23T18:00:00Z` is shown as December 24.
- [ ] A coupon and a promotion can be created and edited, and saving one without changes keeps its times.
- [ ] A student can change only the first name and save.
- [ ] A student changes the password and then the email, stays logged in, and can still load the order history.
- [ ] Staff stay logged in after a password change, and go to the login page after an email change.
- [ ] A 7-character password is refused in the form before anything is sent.
- [ ] An unverified account gets the button to verify the email.
- [ ] A login with MFA on shows the message and leaves no auth cookie.
- [ ] The first login of an account without a time zone saves it.
- [ ] An admin cannot change a role, or deactivate or delete their own account in the UI.
- [ ] A wrong current password, a wrong email code, and an email that is already in use each show their own message, and the form keeps its values.
- [ ] While the password change runs, another request of the same student fails with `invalid_token`. The student stays logged in.
- [ ] After a student changes the password on one device, a second device goes to the login page on its next request.
- [ ] When `GET /auth/password-policy` fails, registration still works.
- [ ] `git grep NEXT_PUBLIC_` finds nothing in `src` or `.env.example`.

**PR 2**

- [ ] The total in the cart is equal to `total_price` of the order, with a promotion and a coupon together.
- [ ] With one course that is no longer on sale in the cart, the others can still be ordered.
- [ ] A 0đ order finishes without VNPay, and the course is in My learning without a reload.
- [ ] The order history shows the price paid and the reason of a failed order.
- [ ] A promotion ends after the cart was opened: the student sees the new amount and has to agree before VNPay opens. After declining, nothing is paid and the page shows the current prices.
- [ ] A course goes off sale after the cart was opened: the order is refused with a message, and the cart then shows the course as not on sale.
- [ ] A coupon is used up by someone else before the order: the student sees why the order was refused.
- [ ] A double click on the pay button creates one order.
- [ ] `payment_under_review` tells the student not to pay again.

**PR 3**

- [ ] A video plays, and continues at the same position after its link expired.
- [ ] Watching a video to the end finishes the lecture, also after a reload.
- [ ] Opening the course again starts at the last item and position, also after the tab was closed while the video played.
- [ ] A quiz with single and multiple choice questions is graded, can be repeated, and shows the solution only after it was passed.
- [ ] Q&A shows more than one page of questions.
- [ ] An instructor can preview the own course without errors. Its quizzes show the correct answers and reasons, have no submit button, and send no progress or attempt.
- [ ] A student who has not finished a quiz never sees its correct answers.
- [ ] Submit is disabled until every question has an answer.
- [ ] With the API stopped for one minute, the video keeps playing without error messages, and the position is saved once the API is back.
- [ ] An instructor deletes a question while a student answers the quiz: the student sees a message and the new version of the quiz.
- [ ] The same lecture is open in two tabs: neither shows an error, and the finished mark is right after a reload.

**PR 4**

- [ ] An instructor creates a paid course, uploads a video, adds a quiz with both types of questions, and submits it. An admin approves it, and it is on sale.
- [ ] Renaming a lecture keeps its video and text.
- [ ] An admin can open the videos and quizzes of a course under review from the course page, and approve or refuse it there. The list has no status button.
- [ ] A course edited while the admin looks at it cannot be approved in the old version.
- [ ] A course under review cannot be edited, and the owner can cancel the submission.
- [ ] Orders can be filtered by date, status and UUID, each alone.
- [ ] Revenue in the dashboard is equal to the API response, and both Excel exports open.
- [ ] Editing a child of a hidden category keeps its parent.
- [ ] `grep -ri topic src` finds nothing about course topics.
- [ ] Refusing a course or review without a reason is stopped in the form.
- [ ] Submitting a course without an image or video shows what is missing.
- [ ] Two admins decide on the same course at the same time: the second one sees a message and the current status.
- [ ] An owner cancels the submission while an admin approves the course: the second action shows a message and the current status.
- [ ] An interrupted video upload leaves the old video in the lecture.
- [ ] A single choice question with two correct answers, and a multiple choice question with one, cannot be saved.
- [ ] Cancelling an order that was paid in the meantime shows a message and the current status.

## Open questions

None. thuan answered all of them on 2026-12-28, see [Decided](#decided). If something else is unclear during the work, ask thuan and don't guess.
