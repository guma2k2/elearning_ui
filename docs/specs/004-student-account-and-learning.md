# 004: Student account and learning

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `acafdad`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, called "the guide" below

The pages where people sign in, and where students learn and manage their account, get the layout of the design and both languages. Students can also search the lessons and change their time zone. This spec follows [003](003-shop-pages.md) and needs no change in the API.

## Context

The findings come from reading the design, the code and the guide. No app was run.

### Pages

| Page | Address | Screens in the design (`project/`) |
|---|---|---|
| Sign in | `/login`, `/oauth/{provider}` | `SignIn`, `SignIn-states`, `SignIn-mobile` |
| Create an account | `/register` | `Register`, `Register-mobile` |
| Verify your email | `/verify/{email}/register` | `Verify`, `Verify-mobile` |
| Forgot password | `/forgotpassword` | `Forgot`, `Forgot-code`, `Forgot-new` |
| My learning | `/my-learning` | `MyLearning`, `MyLearning-review`, `MyLearning-empty`, `MyLearning-mobile` |
| Account settings | `/profile` | `Profile`, `Profile-language`, `Profile-email`, `Profile-password`, `Profile-mobile` |
| Lesson | `/course/{slug}/learning` | `Learning`, `Learning-reading`, `Learning-search`, `Learning-pinned`, `Learning-mobile`, `Learning-lessons-mobile` |
| Quiz | in the lesson page | `Quiz-question`, `Quiz-failed`, `Quiz-passed`, `Quiz-preview`, `Quiz-mobile` |

The layout for phones is in `project/screens.css`.

### Where the design and the API differ

| Design | API | This spec |
|---|---|---|
| Fixed password rules | Admins can change them | The rules come from the API |
| "We sent a new code. The old one no longer works." | The guide does not say so for these codes | "We sent a new code. Use the newest one." |
| Gender can be set to "Not specified" | Gender and date of birth can't be emptied | "Not specified" is only offered while no gender is saved |
| Seven time zones | Any IANA name | All time zones that the browser knows |
| "You are previewing your own course" | Admins see every course | "You are previewing this course" |
| "Send review" for a refused review | Two requests: save, then send it for review | One button that sends both |

### What is wrong today

- "Verify email" on the sign-in page opens the code page, but sends no code. The page still counts down from 15:00. It also starts again at 15:00 after a reload.
- In "Forgot password", "Resend code" uses the request for new accounts. The API refuses it for verified accounts.
- Clicking the time of a note from another lesson moves the video that is open now.
- The time zone is saved at sign-in, but dates ignore it.

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| What does "Forgot password" say about an unknown email? | The same as for a known one |
| One page or three addresses for the reset? | One page. The email and the reset token are never in the address |
| Own video controls, as in the design? | No, the browser's controls stay, with playback speed and keyboard keys |
| Which time zone do dates use? | The one saved in the account. Visitors and accounts without one get the browser's |

## Do

- Build the pages above like the design, at every width.
- Put every text of these pages, their messages and error texts into both languages.
- Add the search in the lessons, and language and time zone in the account settings.
- Fix the four problems above.

## Don't

- Don't add the code for two-step sign-in or the list of devices (007), notifications (009) or certificates (011).
- Don't change the admin area. Its profile page, with the password form it shares today, stays as it is until 005 and 006.
- Don't translate what people wrote: courses, lessons, quizzes, notes, questions, reviews.
- Don't show lesson texts as HTML. They stay plain text with line breaks.
- Don't change how the progress of a video is saved.
- Don't add removing the profile photo. The API can't do it.
- Don't change the API and don't add npm packages.

## Rules

### A. Sign in and create an account

1. These pages have the small header with only the name, as in the design. The language follows 003, rule 2.
2. A refused sign-in is an Alert above the form, not a toast. The email stays, the password is emptied.

| API | Title |
|---|---|
| `auth_error` | Wrong email or password |
| `account_not_verified` | Your email is not verified, with "Verify my email" |
| `account_locked` | Too many attempts: this account is locked for a short time |
| `too_many_requests` | Too many attempts: wait a few minutes. It says nothing about a lock |
| `account_disabled` | This account is disabled |
| Two-step account | This account uses two-step sign-in, as in the design, until 007 |
| Any other error | We could not sign you in |

3. "Verify my email" sends a new code first and then opens the code page. If sending fails, the Alert says why and the page stays.
4. After Google or GitHub, a refused sign-in returns to the sign-in page with an Alert, also for `oauth_email_not_verified`, `staff_password_login_required`, `invalid_oauth_state` and `social_login_failed`. A cancelled sign-in returns without an Alert.
5. The password rules are a list below the field. Each rule gets a check mark while typing. If the rules can't be loaded, there is no list and the API decides.
6. A button shows and hides each password. "Create an account" has no second password field.
7. An email that already has an account gives an error at the field with a link to "Sign in". For an account that is not verified, the code page opens, because the API has sent a new code.
8. The page that a visitor came from is kept through "Create an account", the code and "Sign in". Only addresses of this website are accepted.

### B. Codes and forgot password

9. A code has 6 digits. Other characters are removed while typing, so a pasted "123 456" works. The button is active from 6 digits.
10. "The code works for 14:52" counts down only when this page knows when the code was sent. Otherwise, for example after a reload, it says "The code works for 15 minutes." At 0:00 it says "This code has expired. Send a new one." The button stays active, because the API decides.
11. "Send a new code" empties the field, starts the countdown again and says "We sent a new code. Use the newest one."
12. A wrong or expired code is an error at the field, and the typed code stays.
13. After the code of a new account, the page shows "Email verified" with "Sign in".
14. Forgot password has four steps in one page: email, code, new password, "Password changed" with "Sign in". A reload starts again with the email.
15. `student_not_found` and `account_disabled` look the same as success: the code step opens and says "If … has an account, a code is on its way." Below it: "No email? Check the address, or change it." That link returns to the first step. In the code step, these two errors look like a wrong code.
16. "Send a new code" in this flow uses `forgotpassword` again.
17. The new password is typed twice. If the API refuses the password, the step stays and the same token is used again. If the token is used or expired (`invalid_code`), the page returns to the first step and says why.
18. `/password-confirm` and `/verify/{email}/forgot` no longer exist.

### C. My learning

19. The page says "4 courses, last used first". A card shows photo, title, instructor, progress and "Start" (0%), "Continue" or "Open" (100%, with "Finished").
20. Below that are the student's own stars, and a badge "Being checked" or "Not published" for a review that others can't see. The button says "Leave a rating" or "Edit".
21. A new review starts without stars. "Send review" is active with 1 to 5 stars and a text of 1 to 2.000 characters. A counter shows the length.
22. The dialog of a refused review shows the reason of the admin. "Send review" saves it and sends it to be checked again. If only the second request fails, the dialog stays open and says that the review was saved but not sent. Sending again works.
23. Without courses, the page says "You have no courses yet" with "Find a course".

### D. Account settings

24. The menu has Profile, Language and time zone, Email, Password. From 768px it is on the left, below that it is a row that scrolls. The open part is in the address, so reload and back keep it.
25. Changing the part keeps what was typed in the others. Each part has its own button, and "Saved." appears next to it until something is changed.
26. The photo can be JPG, PNG or WebP up to 5 MB. Another file gives an error and changes nothing. A new photo is shown at once and saved with "Save changes".
27. Names have 1 to 20 characters. A date of birth can't be in the future.
28. Saving the language changes the website at once. It is the same setting as in the header, so both always show the same value.
29. The time zones are sorted by their difference to UTC, for example "(UTC+07:00) Ho Chi Minh City". The saved one is always in the list, also when the browser uses another name for it.
30. If the browser is in another time zone than the chosen one, a line offers the browser's with "Use it". This only fills the field.
31. For signed-in students, all dates of the shop and learning pages use the saved time zone, also in 003's pages. Lengths and the date of birth don't change.
32. Changing the email needs both codes. "Send codes" says where they go. "Cancel" returns and changes nothing. An email that is taken gives an error at the field.
33. Changing the password needs the current one. A wrong one gives an error at that field. There is no second field for the new password.
34. After a new email or password, the student stays signed in here and is signed out everywhere else. Both parts say so.

### E. Lesson page

35. The dark header has the way back to My learning, the course title, "11 of 24 lessons done" (from 1024px), the progress, and "Hide lessons" / "Show lessons" (from 1024px).
36. From 1024px the lessons are on the right and scroll on their own. The search and the title of the open section stay in view. Below 1024px the lessons are the first tab, "Lessons", and "Overview" is open at first.
37. Sections and lessons are numbered by their place: "3. Working with a database", "3.3 Pagination and sorting". A lesson shows its length, "Text" or "Quiz". A section shows "2/5" done.
38. Only the section of the open lesson is unfolded at first. The student can unfold any number. Changing the lesson unfolds its section and brings it into view.
39. The search finds lessons by a part of their name, without regard to case or accents: "phan" finds "Phần". It shows only sections with a result, all unfolded, and "No lesson is called …" without one. The number of results is read out by screen readers. Clearing it returns the list as it was. Section titles are not searched.
40. Choosing another lesson keeps the search, starts the page at the top and does not lose the position in the video.
41. A lesson without a video shows its text and "Mark complete" until it is done. A lesson with neither says "This lesson has no video or text yet." A video has no "Mark complete", because the API decides at 90% watched.
42. "Previous" and "Next lesson" go across sections. They are off at the first and the last one.
43. The owner and admins see "You are previewing this course", no progress, no notes, and no "Mark complete".

### F. Quiz

44. Numbered tiles lead to the questions, with "3 of 5 answered". A question can be opened when all before it are answered. "Submit answers" is active when all are answered.
45. Before the quiz: "You need a score of 80 to pass." and "Your best score is 60." if there is one.
46. Not passed: the score, "3 of 5 right", and per question only Right or Wrong. The buttons are "Back to the lesson" (the lesson before, left out for the first) and "Try again".
47. Passed: the score and each question with the solution and its reasons. The buttons are "Try again" and "Next lesson", which is left out for the last one.
48. Once a quiz is done it stays done. If a later try is below 80, the page says so, and still shows the solution, because the API sends it.
49. Questions the API does not grade are marked "Not graded" and are not in the numbers. A quiz without any gradable question (`quiz_not_gradable`) says that it can't be checked yet.
50. If the quiz was changed meanwhile, a message says so, the quiz is loaded again, and answers that still exist stay chosen.
51. In the preview all questions can be opened, the right answers are marked, and there is nothing to submit.

### G. Notes and questions

52. "New note at 06:12" is only there for a video. The time is the one when the student starts typing. A note has 1 to 500 characters.
53. Notes are shown for "This section" or "Whole course". A note from another lesson shows the title of that lesson. Its time opens that lesson at that second.
54. A note is edited in its place in the list. Deleting asks first.
55. Questions are shown for "This lesson" (not for a quiz), "This section" or "Whole course". All answers are visible without a click. Answers of instructors and admins have a badge.
56. "Ask a question" opens the form, only for students and only in a lecture. "Reply" opens a field below the question. If posting fails, the text stays.
57. People can delete their own questions and answers, admins all of them. If the API refuses because the question has an answer (`question_already_answered`), a message says so.

### H. Loading and errors

58. As in 003, rule 49: a part that can't be loaded shows an Alert with "Try again", never an empty state. An error in the notes does not stop the video.
59. A student who does not own the course gets the page that exists today for it, in both languages.

## Notes for the implementation

- **`EnglishContent`** goes away from `(auth)`, `(immersive)`, `my-learning` and `profile`. In PR 3 the quiz, notes and questions stay wrapped until PR 4.
- **Dates:** `formatDate` and `formatDateTime` have a fixed formatter. They need the time zone. The admin area keeps the browser's until 005 and 006. The server does not know the browser's time zone, so check for hydration errors.
- **Time zone names:** `Intl.supportedValuesOf("timeZone")` can lack `UTC` and `Asia/Ho_Chi_Minh`, and have `Asia/Saigon` instead. Compare names after `Intl` has resolved them.
- **`ChangePasswordCard`** is shared with the admin profile. Give the student page its own form instead of changing the shared one.
- **The password field with its button and the list of rules** are needed by `auth` and `student`. They belong in `src/components/`.
- **Saving language and time zone** exists as `saveAccountSettings`.
- **The reset token** stays in the state of the page. Don't put it into storage.
- **`useLectureProgress` and the renewal of the video link** work with the API's rules for watched time. Move them, don't rewrite them.
- **File size:** `NotesTab`, `QuestionsTab` and `ProfileView` get close to 300 lines with these rules. Split them.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Sign-in pages | 1 to 18 |
| 2 | My learning, account settings, time zone of dates | 19 to 34 |
| 3 | Lesson page: header, list, search, video, text | 35 to 43 |
| 4 | Quiz, notes, questions | 44 to 57 |

PR 2 needs the password field of PR 1. PR 4 needs PR 3. Rules 58 and 59 count for all.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`, at 360px, 768px and 1280px, in both languages. Name in the pull request everything you could not try. `npm run typecheck`, `npm run lint` and `npm run build` pass for every pull request.

**Every pull request**

- [ ] Its pages look like the design at all three widths. No page has a sideways scroll at 360px.
- [ ] No English text is left on its Vietnamese pages, except what people wrote.
- [ ] Everything can be used with the keyboard only. Errors and "Saved." are read out by screen readers.
- [ ] With the API stopped, every part shows an Alert with "Try again" or a message, and typed text stays.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] Every row of rule 2 shows its Alert.
- [ ] An account that is not verified: "Verify my email" sends an email, and the code works.
- [ ] A visitor clicks "Add to cart", creates an account, enters the code, signs in and is on the course page. `?redirect=https://example.com` and `?redirect=/\example.com` lead to the home page.
- [ ] After an admin changes the password rules, the list shows the new ones after a reload.
- [ ] A known email, an unknown one, a staff email and a disabled account show the same page and text in "Forgot password".
- [ ] "Send a new code" in "Forgot password" sends an email, and that code works.
- [ ] Neither email nor token of a reset is in the address, the browser history or the storage.
- [ ] A new password that the API refuses can be corrected without a new code.
- [ ] After a reload, the code page shows no countdown.
- [ ] Cancelling at Google returns to the sign-in page. A staff account with Google sees that it must use its password.

**PR 1: two things at the same time**

- [ ] Forgot password is open in two tabs, and one finishes: the other is told that its code or token no longer works, and can start again.
- [ ] A double click on "Create account" or "Send code" sends one request.
- [ ] The fourth code within 15 minutes gives a message and does not start the countdown again.

**PR 2**

- [ ] Courses with 0%, 35% and 100% show "Start", "Continue" and "Open".
- [ ] A published, a waiting and a refused review each look like rule 20. A refused one is in the admin's list to check after "Send review".
- [ ] With the account set to `Asia/Tokyo` and a browser in Vietnam, an order placed at 23:30 in Vietnam shows the next day, 01:30. After signing out, course dates use the browser's time zone.
- [ ] Changing the language in the header changes it in the settings, and the other way round. Name, gender and date of birth stay the same.
- [ ] A PDF or a photo of 6 MB is refused, and nothing is sent.
- [ ] Reload and back keep the open part of the settings.
- [ ] A wrong current password and a taken email give an error at their field.

**PR 2: two things at the same time**

- [ ] Email codes are requested in two tabs: only the newest codes work, and the older tab says that its codes are wrong or expired.
- [ ] Someone else takes the new email before the codes are entered: a message says so and the old email stays.
- [ ] A second browser is signed out after a new password, the first one stays signed in.
- [ ] A review is written in two tabs: the second tab gets a message, no second review is created, and after loading again it can be edited.

**PR 3**

- [ ] "phan" finds "Phần 1", and "DAT" finds "Đặt hàng". Clearing the search returns the folded sections.
- [ ] In a course with 100 lessons the open lesson is in view after loading and after "Next lesson".
- [ ] A video continues at the saved second after a reload, and after changing the lesson and coming back.
- [ ] A video that reaches 90% is marked as done without a reload, and the numbers in header and section change.
- [ ] After the link of a video has expired, it continues at the same second.
- [ ] The owner and an admin see the preview, and the website sends no progress.

**PR 3: two things at the same time**

- [ ] The same video plays in two tabs: the position is the last one saved, and a finished lesson stays finished.
- [ ] A lesson is deleted while it is open: a message is shown, and the page still works after loading again.

**PR 4**

- [ ] With 5 questions, 4 right pass and 3 right don't. The solution is not in any response before the quiz is passed.
- [ ] A passed quiz that is tried again with a lower score stays done.
- [ ] The time of a note from another lesson opens that lesson at that second.
- [ ] A text with `<b>` in a question, an answer or a note is shown as typed.
- [ ] The eleventh question in an hour gives a message, and the text stays.

**PR 4: two things at the same time**

- [ ] A question of the quiz is deleted while the student answers: rule 50.
- [ ] A double click on "Submit answers", "Save note" or "Post question" sends one request.
- [ ] A note is deleted in a second tab: deleting it here gives a message, and it leaves the list.
- [ ] An instructor answers while the student deletes the question: it stays, and the message says why.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **The new password is typed only once** in "Create an account" and in the settings (rules 6 and 33), as in the design. The button to show it replaces the second field.
2. **The email stays in the address of the code page for new accounts,** so a reload keeps it. Only the reset moves to one page.
3. **After Google or GitHub, people land on the home page,** as today. Rule 8 covers only the sign-in with a password.
4. **A video lesson can also have a text.** Students don't see it today, and the design has no place for it. I leave it out.
5. **Deleting questions and answers stays,** although the design does not show it.
6. **A new review starts without stars** (rule 21), as in the design. Today 5 stars are chosen at first.
7. **A note gets the time when the student starts typing** (rule 52). Today it gets the time of saving, when the video has moved on.
8. **New Vietnamese words:** My learning = Khóa học của tôi, Quiz = Bài kiểm tra, Note = Ghi chú, Question = Câu hỏi, Answer = Câu trả lời, Mark complete = Đánh dấu hoàn thành, Account settings = Cài đặt tài khoản, Time zone = Múi giờ. If 003 already has a word on the website, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
