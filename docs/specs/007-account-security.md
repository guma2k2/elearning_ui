# 007: Account security

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `5f5fa22`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, called "the guide" below. The API's own specs `005-login-sessions.md` and `007-totp-mfa.md` explain the reasons.

People can protect their account with a code from an authenticator app, and see and sign out their devices. Admins set the password and lock rules, unlock a sign-in, and help someone who lost their phone. This spec follows [004](004-student-account-and-learning.md) and [006](006-admin-pages.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and parts of the API's source. No app was run.

### Pages

| Page | Address | Who | Screen in the design (`project/`) |
|---|---|---|---|
| Code at sign-in (new) | `/login/code` | Visitors | None |
| Account settings, part "Security" (new) | `?part=security` on the settings pages of 004, 005 and 006 | Everyone signed in | None |
| System settings (new) | `/admin/settings` | Admins | `AdminSettings`, `AdminSettings-default`, `AdminSettings-mobile` |
| Students, Staff | `/admin/students`, `/admin/users` | Admins | `AdminStudents`, `AdminUsers` |

### What is wrong today

- An account with two-step sign-in can't sign in on the website at all. The website shows "You can't sign in to it on this website yet".
- Nobody can turn it on, see where they are signed in, or sign out a lost device.
- Password and lock rules can be changed only with a direct request to the API.
- An admin can't unlock a sign-in, and can't help someone who lost their phone.

### How the API works

- A code has 6 digits, changes every 30 seconds, and **works only once**. The code that turned two-step sign-in on can't be used to sign in.
- After the password, there are 5 minutes to enter the code. A setup must be confirmed within 15 minutes.
- There are 5 tries in 15 minutes for codes at sign-in, and separately 5 for the settings.
- There are no recovery codes. Only an admin can help after a lost phone.
- No request says whether a sign-in is locked.

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| How is the QR code drawn? | With the package `qrcode.react`. It has no dependencies of its own and draws in the browser |
| Where are two-step sign-in and devices? | In one new part "Security" of the account settings, after "Password" |
| Vietnamese words | Deactivate = Vô hiệu hóa, Activate = Kích hoạt, Deactivated = Đã vô hiệu hóa, Unlock sign-in = Mở khóa đăng nhập |
| Who is reminded to use two-step sign-in? | Nobody. It is only offered in the settings |

## Do

- Ask for the code after every kind of sign-in: password, Google and GitHub.
- Build the parts without a design from the components that exist, at every width, in both languages.
- Build System settings like the design, but only its group "Security policy".

## Don't

- Don't add recovery codes, codes by email or SMS, or "Remember this device". The API has none.
- Don't show the groups "Revenue share" (010) and "Notifications" (009), not even disabled. With one group, there is no group menu yet.
- Don't put the secret, a code or the id of the unfinished sign-in into an address, a log, a toast or the browser's storage. Don't send the secret to another service, for example to draw the QR code.
- Don't show a sign-in as "locked" in the lists. The API doesn't say it.
- Don't show a city or country for a device. The API has only the IP address.
- Don't add npm packages other than `qrcode.react`, and don't change the API.

## Rules

### A. Code at sign-in

1. When the API asks for a code, the page `/login/code` opens. Nobody is signed in yet. After Google or GitHub, the same page opens.
2. The page has one field for 6 digits, "Sign in", and "Back to sign in". It says to open the authenticator app, and that an admin can help if the phone is lost.
3. After a correct code, the person goes where a normal sign-in would have led, including the page they wanted first. A missing time zone is saved as today.
4. The page works after a reload. Without a started sign-in, it goes to `/login`. Someone who is already signed in goes to their start page, as on `/login`.
5. Errors:

   | Code | What happens |
   |---|---|
   | `invalid_code` | At the field: "The code is wrong or was already used. Wait for the next one in your app." The field is emptied and focused |
   | `too_many_requests` | "Too many wrong codes. Wait 15 minutes, then sign in again." |
   | `mfa_challenge_expired` | Back to `/login`: "This sign-in took too long. Please start again." |
   | `auth_error` | Back to `/login`: "Your account has just changed. Please sign in again." Not "Wrong email or password" |
   | `account_disabled` | Back to `/login` with the message that it has there today |
   | Everything else | "Something went wrong. Please try again." The code can be sent again |

6. A new password by "Forgot password" does not turn two-step sign-in off. The next sign-in asks for a code.

### B. Two-step sign-in in the settings

7. The section says whether two-step sign-in is on. If the status can't be loaded, it says so with "Try again", and never shows "off".
8. **Turning it on** has two steps:
   1. The current password. Students who joined with Google or GitHub read that their first password was in the welcome email, with a link to "Forgot password?", as in the part "Password".
   2. The QR code, the key as text, and a field for the 6-digit code.
9. The key is shown in groups of four characters with a "Copy" button. The copied key has no spaces. The link "Open in an app on this device" is for people who are on the phone that has the app.
10. Before turning it on, the page says three things: every sign-in will need a code; all other devices will be signed out; after losing the phone, only an admin can help.
11. After a correct code, the section shows "On", the list of devices is loaded again, and a message says to wait for a new code before the next sign-in.
12. "Cancel" returns to the start, and two-step sign-in stays off. The key is then gone from the page, as it is after a reload. Starting again gives a new key, and the page says that an old entry in the app can be deleted.
13. **Turning it off** asks for the current password and a code in a dialog. Devices stay signed in.
14. Errors in both forms: a wrong password and a wrong code are shown at their field, and nothing else that was typed is lost. After `too_many_requests`: "Too many tries. Wait 15 minutes." If a setup took longer than 15 minutes, step 1 opens again with the reason.
15. If it was turned on or off elsewhere in the meantime (`mfa_already_enabled`, `mfa_not_enabled` when turning off), the section loads the status again and says so.

### C. Signed-in devices

16. Each row shows the browser and system, such as "Chrome on Windows", the IP address, the sign-in time and the last use. Times use the account's time zone. An unknown browser is an "Unknown device".
17. The current device is first and marked "This device". It has no button. The others follow, last used first.
18. "Sign out" on a row works without asking. The device is signed out at its next request to the API.
19. "Sign out all other devices" asks first. It is not shown when there is only one device.
20. If the device was already signed out (`session_not_found`), the list is loaded again, and there is no error.
21. The list shows 10 devices, then "Show all". It is loaded again each time the part opens.

### D. System settings

22. The menu gets "System settings" between "Instructors" and "Profile". Instructors who open the address get "No access".
23. The page has two cards with their own "Save changes": "Password policy" and "Sign-in lock". Saving one leaves what was typed in the other. "Saved." disappears at the next change.
24. **Password policy:** "Default" or "Custom". Custom has minimum length, maximum length and four checkboxes. "People will see:" shows the resulting sentence while typing. Default means at least 8 characters.
25. **Sign-in lock:** a switch. When on: wrong tries until the lock, minutes locked, and minutes until wrong tries are forgotten. "What happens:" explains it in one sentence. When off, it says that 10 tries in 15 minutes are still the limit.
26. Limits, checked before sending: lengths from 8 to 72, with the maximum not below the minimum; tries from 5 to 20; lock from 1 to 1440 minutes; "forget after" from 1 minute to the length of the lock. Only whole numbers. Errors are at the field.
27. With "Default", or with the lock off, the last **saved** numbers are sent, because the API needs every field. Unsaved numbers are dropped.
28. After the policy is saved, forms for a new password in this tab use the new rules at once. Existing passwords keep working, and the card says so.
29. If a card can't be loaded, it shows the error with "Try again" and no form, so that default values are never saved by mistake. The other card still works.

### E. Students and staff

30. The menu of a row gets "Unlock sign-in" for active accounts. It works without asking. The message is "{name} can try to sign in again now.", also if nothing was locked.
31. People with two-step sign-in have a small badge "Two-step" next to their status. Their menu has "Remove two-step sign-in".
32. Removing asks first. The dialog says: only do this after checking that the person is who they say; they are signed out on every device; and they can then sign in with only their password.
33. If it was already removed (`mfa_not_enabled`), the list is loaded again, and the message says that it is already off.
34. The own row stays as in 006, with only "Open your profile". Admins turn off their own two-step sign-in in their settings.
35. The Vietnamese words of "Decided" replace those of 006 in the lists, dialogs, messages and errors.

### F. For all parts

36. A double click sends one request. Buttons are off while a request runs.
37. When a request fails without an answer, what was typed stays, except codes.

## Notes for the implementation

- **The unfinished sign-in** goes into an `HttpOnly` cookie for 5 minutes, set by the Route Handlers of `/login` and `/outbound` through `toLoginClientResponse`. The browser only learns that a code is needed. A new Route Handler `/api/auth/mfa` sends the code with `getClientHeaders`, or else the device list shows the website's server. The cookie is deleted after success, after an error that ends the sign-in, and by every sign-in without a code.
- `/login/code` belongs in `GUEST_ONLY_PATHS`. `src/proxy.ts` compares those paths exactly.
- `MFA_NOT_SUPPORTED` and its texts are no longer needed.
- **The secret** is only in the state of the open form. TanStack keeps the result of a mutation for some minutes, so set `gcTime: 0` and reset it at the end or on "Cancel".
- `FormCodeInput` is reused for all codes. The QR code is always dark on white, with a white margin and a text for screen readers.
- Turning it on keeps this session, so there is no new token. A student's password change makes a new session, so the device list must be loaded again after it.
- All parts of the settings stay mounted. Load the status and devices only while "Security" is open.
- A small function in `src/utils/` reads browser and system from `user_agent`. Edge, Opera and Samsung Internet also contain "Chrome", so they are checked first.
- The number field with "−" and "+" is a new shared field in `src/components/`, because 010 needs it too. The Security part goes to `src/components/settings/`.
- Policy forms get their rules from the key `["password-policy"]`. Invalidate it after saving.
- `mfa_enabled` is already in both list responses, but not in `src/types/admin.ts`.
- `ADMIN_ONLY_PREFIXES` needs `/admin/settings`.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Code at sign-in | 1 to 6 |
| 2 | Part "Security" with two-step sign-in, new package | 7 to 15 |
| 3 | Signed-in devices | 16 to 21 |
| 4 | System settings, unlocking, removing two-step sign-in, new words | 22 to 35 |

Rules 36 and 37 count for all. PR 1 must be live before PR 2, or people lock themselves out. PR 4 should go live together with PR 2, because until then nobody can help after a lost phone.

## Done when

Checked in the browser against a fake API. The points marked "real API" need the real one.

**Every pull request**

- [ ] `npm run typecheck`, `npm run lint` and `npm run build` pass.
- [ ] The pages work at 360, 768 and 1280 px, in both languages, and with only the keyboard.
- [ ] A double click on each button that sends something sends one request.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] An account with two-step sign-in can sign in with password, Google and GitHub, and gets to the page it wanted first after a sign-in with a password.
- [ ] An account without it signs in as before.
- [ ] Each error of rule 5 leads where the table says.
- [ ] After a reload of the code page, the code still works. After 5 minutes, `/login` opens with the reason.
- [ ] The browser's scripts, address and storage never contain the id of the unfinished sign-in.
- [ ] The device list of the API shows the person's browser, not the website's server. (real API)

**PR 1: two things at the same time**

- [ ] The same code is sent in two tabs: one signs in. The other shows an error or goes to `/login`, and works after a reload.
- [ ] The account is deactivated between password and code: `/login` opens with "This account is disabled".

**PR 2**

- [ ] A student, an instructor and an admin can turn it on with Google Authenticator, by QR code and by typing the key. (real API)
- [ ] A wrong password, a wrong code and a sixth try each show their message, and two-step sign-in stays off.
- [ ] After "Cancel" or a reload, the key is nowhere in the page, and the next sign-in asks for no code.
- [ ] A setup older than 15 minutes goes back to step 1 with the reason.
- [ ] Turning it off needs the password and a code. The other devices stay signed in.
- [ ] No request goes to another website while the QR code is shown.

**PR 2: two things at the same time**

- [ ] The setup is started in two tabs: a code from the first key is refused in both, one from the second works. At its next try, the other tab shows "On".
- [ ] It is turned off in one tab while the dialog is open in another: the second one says that it is already off.

**PR 3**

- [ ] Signing out another browser sends it to `/login` at its next request.
- [ ] After "Sign out all other devices", only this one is left, and it stays signed in.
- [ ] Chrome, Edge, Firefox and Safari, on Windows, macOS, Android and iPhone, have the right names. A missing name is "Unknown device".
- [ ] After a student changes the password, the list shows one device, marked "This device".

**PR 3: two things at the same time**

- [ ] The same device is signed out in two tabs: no error, and it is gone in both.
- [ ] This device is signed out from another one while the list is open: the next click leads to `/login`.

**PR 4**

- [ ] A saved policy is in use in the registration form after a reload, and in the staff form of the same tab at once.
- [ ] Each limit of rule 26 is refused at its field, and nothing is sent.
- [ ] "Default" with an invalid number typed before can be saved.
- [ ] A failed load shows no form.
- [ ] A locked person can sign in after "Unlock sign-in". (real API)
- [ ] After "Remove two-step sign-in", the badge is gone, the person is signed out, and signs in without a code. (real API)
- [ ] An instructor who opens `/admin/settings` gets "No access".

**PR 4: two things at the same time**

- [ ] Two admins remove two-step sign-in from the same person: the second one reads that it is already off.
- [ ] Two admins save the same card: the last one wins, and the first one sees it after a reload.

## Before it goes live

- The API needs `MFA_ENCRYPTION_KEY`, with a backup apart from the database. If it is lost, nobody with two-step sign-in can sign in until an admin removes it.
- The website needs `CLIENT_IP_HEADER`. Without it, every device shows the IP address of the website's server.
- **There should be at least two admins.** If the only one loses their phone, only someone with access to the database can help.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **One device is signed out without asking** (rule 18), but all others at once only after asking. A mistake costs only a new sign-in.
2. **Setting it up again needs no old code.** Someone with a new phone who still has the old one turns two-step sign-in off and on again. There is no "Change phone" button.
3. **"Unlock sign-in" only for active accounts** (rule 30). The design shows it also for deactivated ones, but they can't sign in anyway.
4. **The admin decides whether someone is who they say** (rule 32). The website can only remind them.
5. **No question when leaving System settings with unsaved numbers.** The design asks only when changing the group, and there is one group so far. 009 or 010 adds the question together with the group menu.
6. **Two admins save the same card:** the last one wins. The API has no check for it.
7. **An iPad can appear as "Safari on macOS"**, because it says so itself.
8. **After Google or GitHub, people land on their start page,** not on the page they wanted first. It is so today, and this spec doesn't change it.
9. **New words:** Two-step sign-in = Đăng nhập hai bước, Authenticator app = Ứng dụng xác thực, Signed-in devices = Thiết bị đã đăng nhập, This device = Thiết bị này, Security = Bảo mật, System settings = Cài đặt hệ thống, Password policy = Quy tắc mật khẩu, Sign-in lock = Khóa đăng nhập. If the website already has a word, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
