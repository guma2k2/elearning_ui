# 009: Notifications

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `9bd8c7a`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, sections 16, 17 and 22, called "the guide" below. The API's own spec `015-notifications.md` explains the reasons.

Everyone who is signed in gets a bell with their notifications, which arrives without reloading the page. Admins choose which notifications the system sends. This spec follows [003](003-shop-pages.md), [005](005-instructor-area.md) and [006](006-admin-pages.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and the API's source. No app was run.

### Pages

| Part | Where | Who | Screen in the design (`project/`) |
|---|---|---|---|
| Bell (new) | Top bar of the shop pages and of the staff area | Everyone who is signed in | `Header`, `TeachTop`, `AdminTop`, component `NotificationMenu` |
| Lesson page | `/course/{slug}/learning` | Students | None for opening one question |
| Course editor, "Questions" | `/admin/courses/edit/{id}?part=questions` | Instructors, admins | None for opening one question |
| Payments | `/admin/payments` | Admins | Exists since 008 |
| System settings | `/admin/settings` | Admins | `AdminSettings` with the group "Notifications", `AdminSettings-notifications-mobile` |

### What is wrong today

- Students don't see that their question was answered, and instructors don't see new questions, unless they look or read their emails.
- Admins have to open the payment lists every day to find work (see 008).
- The buttons in the notification emails open only the home page.
- Admins can turn the types on and off only with direct requests to the API.

### How the API works

- There are 5 types. The API sends data, and the website writes the text in its own language:

| Type | Goes to |
|---|---|
| `PURCHASE_COMPLETED` | The student who bought |
| `NEW_QUESTION` | The owner of the course |
| `NEW_ANSWER` | The student who asked. If that student writes again, the owner of the course |
| `COURSE_REVIEWED` (`APPROVED`, `REFUSED`, `TAKEN_DOWN`) | The owner of the course |
| `PAYMENT_ACTION_REQUIRED` (`REFUND`, `REVIEW`, `TRANSACTION`) | Every active admin |

- Notifications arrive live over a WebSocket, which wants the sign-in token. This website keeps the token in an `HttpOnly` cookie, so the page can't read it.
- Messages sent while the connection was down are not repeated.
- Reading a notification in one tab is not sent to the others.
- When a sign-in ends, the API closes the connection within 1 minute, without an error.
- Notifications are never deleted. Titles are from the time of the event, and the course or question may be gone since.
- With "website" off for a type, the notification is not in the bell at all, not even later.

### Where the design and the API differ

| Design | API | Plan |
|---|---|---|
| The menu shows one short list | Pages of up to 50 | "Load more" (rule 6) |
| "Someone answers a question: To the student who asked" | Also to the owner of the course, when the student writes again | The settings say both (rule 26) |
| The lesson page has no top bar | | It has no bell, as today. Its questions still load again (rule 18) |

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| How do messages reach the page? | Through the website's server, so the token stays hidden. This needs hosting where the Node server runs all the time |
| What happens when one arrives? | Only the bell changes. No message appears in the corner |
| How are older ones reached? | "Load more" in the menu. No page of its own |
| Are answers live too? | Only together with a notification: the open list of questions loads again |

## Do

- Show the bell on every page that has a top bar.
- Lead each notification to the place where the person can act on it.
- Keep the bell right when the live connection fails.
- Let admins choose, for each type, between the website and email.

## Don't

- Don't give the token to the page, and don't put it into an address or a log.
- Don't show a message in the corner, play a sound, or ask for browser notifications.
- Don't let people turn off their own notifications. The API can't do it.
- Don't show what others wrote as HTML.
- Don't listen to the channel of a question (`/topic/questions/{id}`).
- Don't show payouts (010) or certificates (011) in the bell or in the settings, not even disabled.
- Don't change the API.

## Rules

### A. The bell

1. Everyone who is signed in sees the bell in the top bar, on phones too. Visitors don't see it, and nothing is requested for them.
2. The bell shows the number of unread notifications, "99+" above 99, and nothing at 0. Its name for screen readers contains the exact number.
3. The menu shows the newest 20, with icon, title, detail and time. Unread ones are marked, and not only by a colour.

| Type | Title | Detail | Opens |
|---|---|---|---|
| `PURCHASE_COMPLETED` | Your courses are ready | The first course, "and 2 more" | My learning |
| `NEW_QUESTION` | New question from {name} | Question title | The question in the course editor |
| `NEW_ANSWER` | {name} answered your question. For staff: {name} wrote again | Question title | Students: the question on the lesson page. Staff: in the course editor |
| `COURSE_REVIEWED` | Your course is approved / needs changes / was taken off sale | Course title, and the reason if there is one | The course in the course editor |
| `PAYMENT_ACTION_REQUIRED` | A refund to send / A payment to check / A transfer without an order | The amount | Refunds / "To check" / "Transfers without an order" |

4. Long texts are cut after two lines. If the API sends no name, the title says "Someone". A type that this website doesn't know is not shown.
5. The list is loaded again each time the menu opens.
6. "Load more" loads the next 20 and disappears at the end. A notification that arrives meanwhile makes no entry appear twice.
7. Opening a notification marks it as read, closes the menu and opens its place. If marking fails, the place opens anyway, and the notification stays unread. Opening the menu alone marks nothing.
8. In the staff area, opening a notification first asks about unsaved changes, as every link there does. Staying keeps the notification unread.
9. "Mark all as read" is there while something is unread. If it fails, everything stays unread and the menu says so.
10. An empty list says "No notifications yet". A failed load shows the error with "Try again" in the menu. If only the number can't be loaded, the bell shows no number.
11. After signing out, or signing in as someone else, nothing of the account before is shown.

### B. Opening one question

12. `/course/{slug}/learning?question={id}` opens the lesson of the question, with the tab "Questions". The question is first, and marked. The others follow without it.
13. `/admin/courses/edit/{id}?part=questions&question={id}` does the same in the course editor.
14. If the question is gone, or belongs to another course, the page opens as usual and says "This question does not exist anymore". If it can't be loaded, the page says so with "Try again".
15. These addresses also work from an email, after a reload, and when the person has to sign in first. If the page is already open, the question changes without a reload.
16. `/admin/payments?kind={kind}` opens the list of that kind: `REFUND` "Refunds", `REVIEW` "To check", `TRANSACTION` "Transfers without an order". The API needs one address for all three in its emails.

### C. Live messages

17. A new notification raises the number, and an open menu shows it first. The focus and the scroll position stay.
18. When a `NEW_QUESTION` or `NEW_ANSWER` arrives, the questions on the page are loaded again, on the lesson page too. What someone is writing stays.
19. After the connection was down, the number and the list are loaded again.
20. A lost connection is opened again by itself, with growing breaks of up to 30 seconds. Nobody sees an error, and the bell works as in part A meanwhile.
21. After the sign-in has ended, the page doesn't try again.
22. A tab in the background stops listening. When someone returns to it, it listens again and rule 19 applies.
23. The website's server passes messages only to the person whose sign-in it used. It takes no address, channel or account from the page. When the page closes, it closes its connection to the API too.

### D. Settings

24. "System settings" gets a menu with "Security policy" (the two cards of today) and "Notifications". The group is in the address (`?group=notifications`).
25. Changing the group, or leaving the page, with unsaved changes asks first. This also counts for the two cards of 007.
26. "Notifications" is a table with the 5 types, who gets each one, and a checkbox each for "Website" and "Email". It says that this applies to everyone, and that a type without "Website" doesn't appear in the bell.
27. "Save changes" sends all 5 types with both choices. After a failure, everything chosen is still there.
28. If the settings can't be loaded, the page shows the error with "Try again", and nothing can be saved.

### For all

29. A double click sends one request.
30. All texts exist in English and Vietnamese. Changing the language also changes the notifications that are already shown.

## Notes for the implementation

- **Passing messages on:** a Route Handler answers with server-sent events (`text/event-stream`). For each open stream, it connects to the API's `/ws`, sends the token in the STOMP `CONNECT`, waits for `CONNECTED` and subscribes to `/user/queue/notifications`. `/ws` has no `/api/v1`, so its address is made from the origin of `BACKEND_URL`.
- **STOMP:** `@stomp/stompjs` 7 has no dependencies of its own and is used only on the server. It needs `WebSocket` in Node, which Node 22 and later have.
- **Browsers allow only 6 connections to one website over HTTP/1.1**, and each stream takes one of them. Seven open tabs would block the whole website. So a hidden tab closes its stream (rule 22).
- **Reconnecting:** the browser's `EventSource` tries again by itself, but not after an HTTP error, and its breaks don't grow. Tell an ended sign-in (401) apart from an API that is down.
- **Heartbeats:** send a comment regularly so that a proxy doesn't close a quiet stream, and set `X-Accel-Buffering: no` for nginx.
- **Messages are snake_case** and come without the envelope. Convert them as in `readBackendResponse`, and check them with Zod, because they are an API boundary.
- **The number:** ask for `unread-count` again after a message, instead of counting on the page.
- **One question:** `GET /question-lecture/{id}` returns it with its lesson and section. The lesson page and the editor load questions in pages of 20, so it may not be among the first.
- `Popover.tsx` exists. The menu is a dialog and not a `DropdownMenu`, because it has more than one kind of button.
- The menu is needed by the shop and the staff area, so it belongs to the shared folders and not to a feature.
- `GuardedLink` and `useUnsavedStore` exist for rules 8 and 25.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Opening one question, and the payment lists by kind | 12 to 16 |
| 2 | The bell, without live messages | 1 to 11 |
| 3 | Live messages | 17 to 23 |
| 4 | Notification settings | 24 to 28 |

Rules 29 and 30 count for all. PR 2 needs PR 1, and PR 3 needs PR 2. PR 4 can go live at any time.

## Done when

Checked in the browser against a fake API. The points marked "real API" need the real one.

**Every pull request**

- [ ] `npm run typecheck`, `npm run lint` and `npm run build` pass.
- [ ] The pages work at 360, 768 and 1280 px, in both languages, and with only the keyboard.
- [ ] A double click on each button that sends something sends one request.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] A question that is not among the first 20 opens from its address, for a student and for an instructor, also after signing in first.
- [ ] A second address opens on a page that is already open.
- [ ] A deleted question, one of another course and a malformed id open the page as usual with the message.
- [ ] Each `kind` opens its list. An unknown one opens "To check".
- [ ] An instructor who opens `/admin/payments?kind=REFUND` gets "No access".

**PR 2**

- [ ] Each type and each result or kind of rule 3 shows its text and opens its place, for the right role.
- [ ] A title or name with `<script>`, a missing name and very long texts are shown as plain, cut text.
- [ ] 0, 1, 99 and 100 unread show nothing, 1, 99 and 99+.
- [ ] "Load more" reaches the last one, and none appears twice after a new one arrived.
- [ ] Marking one, or all, as read fails: rules 7 and 9 apply.
- [ ] An instructor with unsaved changes opens a notification and stays: nothing is lost, and it is still unread.
- [ ] Visitors have no bell, and no request is sent. After signing in as someone else, no old entry is visible.

**PR 2: two things at the same time**

- [ ] The same notification is opened in two tabs: both succeed, and both show it as read after opening the menu again.

**PR 3**

- [ ] A new notification appears in two visible windows without a reload, with the menu open and closed.
- [ ] A new answer appears in the open list of questions, and a half-written answer is still there.
- [ ] The API stops and starts again: the page shows no error, connects again, and shows what was sent meanwhile.
- [ ] With 7 open tabs, the website still loads pages.
- [ ] After signing out, the stream ends and no new one is tried.
- [ ] After closing the page, the server has no connection to the API left.
- [ ] The token is not in the page, in any answer to it, in an address or in the server's log.
- [ ] The stream refuses visitors.
- [ ] A real question, answer, purchase and course check arrive at the right person. (real API)

**PR 3: two things at the same time**

- [ ] A student and an instructor with the same email are signed in in two browsers: each gets only their own. (real API)
- [ ] A notification arrives while "Mark all as read" is running: the number matches the API afterwards.

**PR 4**

- [ ] Each of the 10 checkboxes is saved and still right after a reload.
- [ ] Unsaved changes in each group ask before the group changes and before the page is left.
- [ ] After a failed save, the choices are still there. After a failed load, nothing can be saved.
- [ ] An instructor who opens the page gets "No access".

**PR 4: two things at the same time**

- [ ] Two admins save different choices: the last one wins, and both see it after a reload.

## Before it goes live

- **The hosting must run the Node server all the time.** The `Dockerfile` in the repository still builds a static page for nginx (`/app/dist`), which this app doesn't produce. How the website is hosted has to be clear before PR 3.
- The hosting needs Node 22 or later. The `Dockerfile` uses 20.
- The website's server must reach the API's `/ws`, and a proxy in front of the website must not hold back or cut long answers.
- Set these variables of the API after PR 1, with the website's address in front:

| Variable | Address |
|---|---|
| `UI_LINK_MY_COURSES` | `/my-learning` |
| `UI_LINK_STUDENT_QUESTION` | `/course/{course_slug}/learning?question={question_id}` |
| `UI_LINK_INSTRUCTOR_QUESTION` | `/admin/courses/edit/{course_id}?part=questions&question={question_id}` |
| `UI_LINK_INSTRUCTOR_COURSE` | `/admin/courses/edit/{course_id}` |
| `UI_LINK_ADMIN_PAYMENTS` | `/admin/payments?kind={kind}` |

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **One new package, `@stomp/stompjs`,** only on the server. The alternative is to write the protocol by hand.
2. **No bell on the lesson page,** because the design has no top bar there.
3. **A background tab doesn't listen** (rule 22). So its number is old until someone returns to it.
4. **Another tab shows a read notification as read only after its menu is opened, or after a reload.** The API doesn't tell other tabs.
5. **When another admin has already handled a payment,** the notification stays unread for the others and opens a list where the entry is gone.
6. **Leaving System settings with unsaved numbers now asks** (rule 25). 007 left this open for 009 or 010.
7. **If two admins save the settings, the last one wins,** as with the other settings.
8. **New words:** Notifications = Thông báo, Mark all as read = Đánh dấu tất cả là đã đọc, No notifications yet = Chưa có thông báo nào, Load more = Xem thêm, Security policy = Chính sách bảo mật, Website = Trang web. If the website already has a word, that one is used.

## Open questions

- **Where will the website be hosted?** Parts A, B and D work anywhere. Part C needs a server that runs all the time. If it will be a serverless host, thuan decides again before PR 3.
