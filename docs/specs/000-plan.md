# 000: Plan of the specs

**Status:** Approved by thuan on 2026-12-29
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`)
**Components:** [E-Learning design system](https://claude.ai/artifact/GyY9vTSmYp1hbXuteURgjU) (version `1798457195-151c`)
**API:** `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`. Spec 001 used the same version.

001 and 002 did not use the main screens. From 003 on, every spec follows them. The existing pages get their final layout first, then the new features are added.

This plan comes from reading the main version of every screen, the code and the API guide. Phone screens and other variants are compared when their spec is written.

## Specs

| No. | Spec | Contains | Needs |
|---|---|---|---|
| 001 | Connect to the new API | Done | |
| 002 | Apply the design system | Done | |
| 003 | [Shop pages](003-shop-pages.md) | Header, home, search with the level filter, ratings on cards, course page, cart, checkout, purchase history | |
| 004 | [Student account and learning](004-student-account-and-learning.md) | Sign-in pages, My learning, account settings, lessons, quiz | 003 |
| 005 | [Instructor area](005-instructor-area.md) | Own menu, my courses, course editor, deleting content, editing questions, dashboard, profile | 003 (its first pull request) |
| 006 | [Admin pages](006-admin-pages.md) | Course check, lists, dashboard, categories, coupons, promotions, students, staff, profile | 005 |
| 007 | [Account security](007-account-security.md) | Two-step sign-in, signed-in devices, password and lock settings, unlocking an account | 004, 006 |
| 008 | [Bank transfer and payment admin](008-bank-transfer-and-payment-admin.md) | SePay, payments to check, transfers without an order, refunds | 003, 006 |
| 009 | [Notifications](009-notifications.md) | Bell, realtime messages, notification settings | 003, 005, 006 |
| 010 | [Payouts](010-payouts.md) | Earnings, bank account, paying instructors, revenue share | 005, 006 |
| 011 | [Certificates](011-certificates.md) | Getting, showing, checking and revoking a certificate | 004, 006 |

005 needs only the language support of 003, not its pages.

## What changes on the existing pages

| Page | New in the design |
|---|---|
| Header | Opens the categories in one menu, shows the cart on hover, switches the language |
| Home | "Continue where you stopped" for students. The large welcome text is only for visitors |
| Search | Level filter, a removable chip per filter, "Filters" button on phones |
| Course page | Buy bar on phones |
| Cart | Courses that cannot be bought are listed apart from the total |
| Purchase history | Tabs All, Paid, Waiting, Not paid. Orders open in place instead of in a dialog |
| Account settings | Menu with Profile, Language and time zone, Email, Password. Language and time zone can be changed |
| Learning | Search in the lessons |
| Course editor | Lessons on the left, editor on the right. Sections, lessons and questions are edited on the page instead of in dialogs, and moved by dragging or with buttons |
| Instructors | Own menu: Dashboard, Courses, Earnings, Profile |
| Admin courses | A page to check a course before approving it |
| Admin lists | Buttons with counts instead of a status field |
| Admin dashboard | "Waiting for you" with links to open work, a chart of the revenue |

## Where the design and the API differ

| Design | API | Plan |
|---|---|---|
| Home: "11 of 24 lessons done" | The list of courses has only a percentage | Show the percentage |
| Course page: numbers of the instructor, "More from …" | Always 0 and an empty list | Left out in 003. Needs a change in the API |
| Password rules are fixed | Admins can change them | Keep loading the rules from the API, as today |
| An answer that is removed goes when the question is saved | Saving keeps answers that are left out. Deleting needs one more request per answer | 005 sends these requests after saving |
| Lessons are moved by dragging | No request for a new order. A lesson gets a new `number` when it is saved | "Save order" sends one request per moved item, see 005 |
| Sign-in says that two-step accounts cannot sign in | They can, with a code | 007 replaces the message |

## Missing in the design

- Two-step sign-in: entering the code, turning it on and off
- The list of signed-in devices
- Certificates: the certificate, the public page to check it, the button in My learning, revoking it as an admin

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| Which languages does the website have? | English and Vietnamese on every page, starting with 003. thuan checks the Vietnamese texts |
| Which words does the course status use? | Those of the design: "Draft", "Needs changes", "In review", "On sale" |
| When is an answer deleted that is removed while editing a question? | With "Save question", as in the design. This replaces the earlier decision "right away" |
| Who designs the missing screens? | They are built from the components of the design system |
