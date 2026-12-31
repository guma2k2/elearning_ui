# 012: Sign-in by site and storage limit

**Status:** Approved by thuan on 2026-12-31
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `4e15951`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below. It has one sign-in page for everyone and no screen for storage. The new parts follow its sign-in page and system settings, and use the components of the [design system](https://claude.ai/artifact/GyY9vTSmYp1hbXuteURgjU).
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a8425c2`, sections "Site", 19 and "media-storage", called "the guide" below. The reasons are in the API's specs `019-media-storage-and-cleanup.md` and `020-sign-in-by-site.md`.

| API change | Commit | Where, on 2026-12-31 |
|---|---|---|
| Storage limit (API spec 019) | `16ca755` | On `dev`, merged with pull request 159 |
| Sign-in by site (API spec 020) | `e7b540a` | On `dev`, merged with pull request 161 |

Students, instructors and admins each sign in on their own address. Admins see how much storage is used and change the limits. **With the current `dev` of the API, nobody can sign in, register or use Google and GitHub until PR 1 of this spec is live.**

## Context

The findings come from reading the code, the design, the guide and the API's source. No app was run.

### The three sites

| Site | Address in development | Who can sign in | Sign-up, Google, GitHub |
|---|---|---|---|
| Student | `http://localhost:3000` | Students | Yes |
| Instructor | `http://instructor.localhost:3000` | Instructors | No |
| Admin | `http://admin.localhost:3000` | Admins | No |

All three are the same website, running once.

### How the API works now

- Login, registration, and starting and finishing a social login need the header `X-Site-Origin` with the site's address. Without it, or with an unknown one, they return `invalid_site`.
- On the wrong site, a correct password gets the same `auth_error` as a wrong one. It counts as a failed try, and the lock is shared by all sites.
- Existing sessions stay valid. No other request needs the header, also not the code of the two-step sign-in.
- All videos, images and files share one limit, 50 GB by default. When it is reached, every upload returns `media_storage_full`, also a profile photo.
- A video can have 250 MB by default, instead of 2 GB. Admins can change both limits. Instructors can read them.
- Unused images and files are deleted after 1 day. The website saves an image right after uploading it, so nothing has to change for this.

### What is wrong today

- The website doesn't send the header.
- It has one sign-in page, with sign-up and social login, on one address.
- The lesson editor says "up to 2 GB" and checks that size in the browser.
- `media_storage_full` has no text of its own, and admins can't see or change the limits.
- **Video uploads would fail on the staff sites.** The browser sends videos straight to S3, and the API's `infra/aws/media-storage.yml` allows only one website address (`UiOrigin`).

## Decided

| Question | Decision, 2026-12-31 |
|---|---|
| Which pages do the staff sites have? | Only the staff area, sign-in, the lesson preview and certificate pages. Student pages lead to the student site |
| What happens to `/admin/...` on the student site? | Signed-in staff are sent to the same page on their own site and sign in there once more |
| Does the student sign-in page mention the other sites? | Only the instructor site, always, for everyone |
| How do instructors learn the video limit? | The upload field shows it. Changed on 2027-01-01, because instructors can now read the setting (elearning_api pull request 162) |

## Do

- Take the site from the address that the browser opened, and compare it with the three configured addresses.
- Send the header from the website's server only.
- Lead people to the right site wherever a link crosses from one to another.
- Say clearly that the storage is full, and that it isn't the fault of the file.

## Don't

- Don't tell anyone that their account belongs to another site. The API hides this on purpose.
- Don't take the site from the request body, the address's parameters or a header that the browser can set for this purpose.
- Don't share the sign-in cookies between the sites.
- Don't rename `/admin/...` pages, and don't build separate apps.
- Don't check the total storage limit in the browser before an upload. The largest video is checked (rule 17).
- Don't show the storage in use per person, course or type. The API has only the total.
- Don't add npm packages.

## Rules

### A. Everyone: Sending the site

1. Login, registration, and starting and finishing a social login send `X-Site-Origin` with the address of the site that the browser opened.
2. The three addresses are settings of the website's server. If one is missing, isn't a plain address without a path, or appears twice, these requests fail with a clear message in the server log. From PR 2 on, no page opens without them, because every page needs the addresses.
3. If the browser opened an address that is none of the three, no header is sent. The sign-in page then says: "Sign-in doesn't work at this address. Open the website at its usual address."
4. A header `X-Site-Origin` sent by a browser is never passed on.

### B. Sign-in pages

5. The student site keeps its sign-in page, with sign-up, "Forgot password?", Google and GitHub. Below, a line is always shown: "Are you an instructor? Sign in here", a link to the instructor site.
6. If the visitor came from a page under `/admin`, that link leads back to the same page after signing in.
7. The sign-in pages of the staff sites are titled "Instructor sign-in" and "Admin sign-in". They have email and password only, without sign-up, Google, GitHub and "Forgot password?".
8. In place of "Forgot password?" they say: "Forgot your password? Ask an admin." The API can reset passwords only for students.
9. A wrong site shows exactly the same message as a wrong password.
10. After signing in on a staff site, the dashboard opens, or the page the person came from. The two-step sign-in works on all sites as today.

### C. Which page is on which site

11. On the instructor and admin sites:

    | Address | What happens |
    |---|---|
    | `/` | Opens the dashboard, or sign-in without a session |
    | `/admin/...`, `/login`, `/login/code`, `/forbidden` | Work as today |
    | `/course/{slug}/learning` (lesson preview), `/certificates/{code}` | Work as today |
    | `/register`, `/verify/...`, `/forgotpassword`, `/oauth/...` | Open the sign-in page of the same site |
    | All other pages, such as courses, search, cart and profile | Lead to the same page on the student site |

12. On the student site, `/admin/...` sends signed-in instructors and admins to the same page on their own site, with its parameters. Visitors get the sign-in page, and students get "No access", as today.
13. Staff who are still signed in on the student site can go on looking at it and can sign out there. "Admin" in their account menu leads to their own site.
14. "Go to the website" and the link to the shop in the staff menu lead to the student site. There, the person is a visitor.
15. The copied link, the printed address and the QR code of a certificate always have the address of the student site, wherever the page is open.
16. Signing out on one site doesn't sign out on another. The list of signed-in devices shows each as its own entry.

### D. Uploads

17. The hint of the video field names the current limit, such as "MP4 or WebM, up to 250 MB". The browser checks the type and this limit. Before it refuses a video for its size, it loads the limit again, so a raised limit counts without a reload. If the limit can't be loaded, the hint has no size and only the type is checked.
18. If the video is too big, the field says "This video is larger than 250 MB. Compress it or split the lesson.", with the current limit. If only the API refuses it, the field says "This video is too big. Compress it or split the lesson.", and the hint gets the new limit. Nothing has been uploaded at that point.
19. If the storage is full, each upload says "The storage of the website is full, so nothing can be uploaded right now. Please tell an admin." This applies to videos, course covers and profile photos.
20. After such a refusal, everything typed is still there, and the old video, cover or photo stays. The person can save the rest without the new file: a chosen cover or photo is dropped, so the next save leaves it out.
21. Images keep their limit of 5 MB and the check in the browser.

### E. Admins: Storage settings

22. The system settings get the group "Storage" after "Notifications". Only admins can open it.
23. It shows the storage in use and the total limit, for example "12.4 GB of 50 GB used", with a bar. 1 GB is 1,024 MB.
24. A note says that images and files from before this limit are not counted, so the real storage can be higher. It also says that unused uploads count until they are deleted after about a day.
25. If the storage in use has reached the limit or is above it, a warning says that nobody can upload anything. The bar is then full, and the numbers show the real values.
26. Two fields can be changed:

    | Field | Allowed |
    |---|---|
    | Total storage, in GB | Whole number, 1 to 10,240 |
    | Largest video, in MB | Whole number, 1 to 5,120, and not more than the total storage |

27. A wrong value is refused at its field, and nothing is sent.
28. The total may be set below the storage in use. Before saving, the card says that nothing is deleted, but nobody can upload until there is space again.
29. After saving, the card shows the values and the storage in use from the API's answer. The new limits count from the next upload.
30. Unsaved changes, loading errors and the save button work as in the other groups.

### F. All parts

31. A double click sends one request.
32. All texts exist in English and Vietnamese.

## Errors

| Code | Where | What the website shows |
|---|---|---|
| `invalid_site` | Sign-in, sign-up, social login | Rule 3 |
| `auth_error` | Sign-in | "Wrong email or password", as today |
| `unauthorized`, `staff_password_login_required` | Sign-up and social login on a staff site | Can't happen from a page, because rule 7 removes both. The existing texts stay |
| `max_upload_size_exceeded` | Video | Rule 18 |
| `media_storage_full` | Every upload | Rule 19 |

## Notes for the implementation

- **Rule 1:** the login route, both social login routes and the proxy route for registering add the header with `getSiteHeaders`. It is not in `getClientHeaders`, which every request uses: a wrong setting would then break the whole website and not only sign-in.
- **Finding the site:** compare the `Host` header with the configured addresses and send the configured one. Don't use `request.url` or `request.nextUrl.origin`: in the installed Next.js 16.5.3 the server builds them from its own host name, so they would say `localhost` on every site.
- **Settings:** three new variables in `src/lib/env.ts` and `.env.example`, with the same values as the API's `UI_URL`, `UI_INSTRUCTOR_URL` and `UI_ADMIN_URL`. Pages get the addresses from the server, not from `NEXT_PUBLIC_` variables, so one image works in every environment.
- **Rules 11 and 12** belong in `src/proxy.ts`. Redirects to another site use only the configured addresses.
- **Cookies** have no `Domain` today, so each site already has its own. Keep it that way.
- **Development:** browsers open `*.localhost` without a change to the hosts file, and this Next.js version allows it in `next dev`.
- **Rule 15:** `CertificateSheet` and `CertificateView` use `window.location.origin` today.
- **Rule 14:** the links are in `AdminSidebar` and `AccountMenu`. `forbidden` and `not-found` lead to `/`, which rule 11 covers.
- **Rule 17:** `VideoField` checks the limit, because replacing a video doesn't use `FileUpload`. `MAX_VIDEO_MB` and `maxSizeMb` are gone.
- **Rule 19:** `VideoField`, the course page form and the profile forms show errors through `getApiErrorMessage`, so a text in `apiErrors` is enough. Check that each one really shows it.
- **Rule 18:** `max_upload_size_exceeded` has the text "This file is too big." for all files. The video field needs its own.
- **Rules 22 to 30:** follow `SignInLockCard`. `usedBytes` is in the API's answer but must not be sent back, and it must not count as a field in `hasChanges`.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Send the site | 1 to 4 |
| 2 | Sign-in pages and pages per site | 5 to 16 |
| 3 | Upload messages and video hint | 17 to 21 |
| 4 | Storage settings | 22 to 30 |

Rules 31 and 32 count for all. PR 2 needs PR 1. PR 3 and PR 4 need neither.

**PR 1 is urgent and safe to release first,** because today's API ignores the header. From PR 1 on, staff can already sign in on their own address, where all pages still work.

## Done when

Checked in the browser against a fake API. The points marked "real API" need the real one.

**Every pull request**

- [ ] `npm run typecheck`, `npm run lint` and `npm run build` pass.
- [ ] Changed pages work at 360, 768 and 1280 px, in both languages, and with only the keyboard.
- [ ] A double click on each button that sends something sends one request.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] On each of the three addresses, login sends exactly that address. Registration and both steps of social login do so on the student site.
- [ ] A capital letter in the address works. `http://127.0.0.1:3000` sends no header and shows the message of rule 3.
- [ ] A browser that sends its own `X-Site-Origin` doesn't change what the API gets, on the login route and on the proxy route.
- [ ] With a missing, doubled or wrong setting, the server log names it.
- [ ] A student, an instructor and an admin can each sign in on their own site, and on neither of the others. (real API)
- [ ] Registration, Google and GitHub work on the student site. (real API)

**PR 2**

- [ ] Each address in the table of rule 11 does what the table says, on both staff sites, with and without a session.
- [ ] An instructor with an old session who opens `localhost:3000/admin/courses/edit/5?part=questions` lands on the same page of the instructor site after signing in. The same works for an admin.
- [ ] A visitor and a student who open `/admin` on the student site get sign-in and "No access".
- [ ] The staff sign-in pages have no sign-up, Google, GitHub or "Forgot password?".
- [ ] A correct password on the wrong site and a wrong password give the same page, word for word.
- [ ] No link or `redirect` parameter leads to an address outside the three sites.
- [ ] An account with two-step sign-in can sign in on each staff site.
- [ ] The copied link, the print and the QR code of a certificate have the student address when an admin opens it.
- [ ] The bell, live messages and the lesson preview work on the instructor site. (real API)

**PR 2: two things at the same time**

- [ ] A student and an instructor are signed in in the same browser, each on their site. Signing one out leaves the other signed in.
- [ ] The session ends while a staff page is open: the sign-in page of the same site opens and leads back to that page.
- [ ] The same email is tried on two sites until it is locked: both show "Too many attempts". (real API)

**PR 3**

- [ ] With a limit of 250 MB, a video of 300 MB is refused without a request for a link, and exactly 250 MB is accepted.
- [ ] The limit is lowered after the page was opened: the API refuses the video, no byte is uploaded, and the message is the one of rule 18.
- [ ] The limit can't be loaded: a video can still be uploaded.
- [ ] After an admin raises the limit, the same video can be uploaded without a reload. (real API)
- [ ] With a full storage, a video, a cover, a student's photo and a staff photo each show the message of rule 19. Text typed in the same form is still there and can be saved without the file.
- [ ] The fixed limit "2 GB" is gone.

**PR 3: two things at the same time**

- [ ] The storage fills up between choosing a cover and saving: the message appears and nothing typed is lost.
- [ ] The limit is lowered while a video is uploading: the upload finishes and can be used. (real API)

**PR 4**

- [ ] Storage of 0, half full, exactly full and above the limit each show the right numbers and bar. The last two show the warning.
- [ ] An empty field, 0, 1.5, 10241 GB and 5121 MB are refused at the field. With 1 GB, a video limit of 1025 MB is refused and 1024 MB is accepted.
- [ ] Setting the total below the storage in use shows the notice of rule 28 before saving, and can be saved.
- [ ] The request to save has only the two limits.
- [ ] If loading fails, there is no form, only "Try again". If saving fails, the typed values stay.
- [ ] Instructors who open the page get "No access".

**PR 4: two things at the same time**

- [ ] Two admins save different limits: the last one counts, neither sees an error, and a reload shows the saved values.

## Before it goes live

- **Release order:** PR 1, then the API. PR 2 needs the two new addresses to work first, because it sends staff there.
- **S3 must accept uploads from the instructor and admin sites.** This needs a change in `infra/aws/media-storage.yml` of the API, which takes only one address. Without it, instructors can't upload videos on their site.
- **Both new addresses** need DNS and HTTPS, and the reverse proxy must pass on the `Host` that the browser sent.
- **The addresses must be equal** in the website's and the API's settings, to the letter except for capitals.
- **Links in emails:** `UI_LINK_INSTRUCTOR_QUESTION` and `UI_LINK_INSTRUCTOR_COURSE` must lead to the instructor site, `UI_LINK_ADMIN_PAYMENTS` to the admin site.
- **Database:** run the API's `docs/sql/add_media_storage.sql` with the API stopped, after a backup.
- **Tell instructors** about their new address and that videos over 250 MB are refused. **Tell admins** their address, because the website doesn't show it anywhere.
- `docs/go-live.md` was written before these changes. Its lists of variables, scripts and email links need these points.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **Staff sign-in says "Ask an admin" for a forgotten password** (rule 8).
2. **Staff who look at the student site are visitors there** (rule 14), because each site has its own sign-in. They can't sign in on it.
3. **`/register` on a staff site opens sign-in, not the student sign-up** (rule 11), so that no instructor creates a student account by mistake.
4. **An admin with an old bookmark and no session gets no hint** on the student sign-in page, only the link for instructors. This follows from not showing the admin address.
5. **The storage card has no "nearly full" warning** (rule 25), only one when it is full. The API sends no notification either.
6. **Words:** Storage = Dung lượng lưu trữ, Total storage = Tổng dung lượng, Largest video = Dung lượng tối đa của video, Instructor sign-in = Đăng nhập dành cho giảng viên, Admin sign-in = Đăng nhập dành cho quản trị viên. If the website already has a word, that one is used.

## Open questions

1. **What are the three addresses in production?** Needed for the release, not for the code. The API's spec 020 has the same open question.
2. **Who changes the S3 rule in the API's repository, and when?** PR 2 must not go live before that.
