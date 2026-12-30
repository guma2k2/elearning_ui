# 011: Certificates

**Status:** Approved by thuan on 2026-12-30
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `61c61c7`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below. It has no certificate screens, only a line on the course page. The new pages are built from the components of the [design system](https://claude.ai/artifact/GyY9vTSmYp1hbXuteURgjU), as decided in [000](000-plan.md).
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, sections 13 and 24, called "the guide" below. The API's own spec `014-learning-progress-and-certificates.md` explains the reasons. Where the two differ, the guide counts.

Students get a certificate for a finished course and can print it or share its link. Anyone with the link can check it. Admins can revoke it. This spec follows [004](004-student-account-and-learning.md) and [006](006-admin-pages.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and the API's source. No app was run.

### Pages

| Page | Address | Who |
|---|---|---|
| Certificate (new) | `/certificates/{code}` | Everyone, without signing in |
| My learning | `/my-learning` | Students |
| Lesson page | `/course/{slug}/learning` | Students |
| Course page | `/courses/{id}` | Everyone |
| Certificates (new) | `/admin/certificates` | Admins |

### What is wrong today

- The API issues certificates, but students can't get or see one on the website.
- Nobody can check a certificate, and an admin can revoke one only with a direct request to the API.

### How the API works

- A certificate needs every lecture and every quiz that can be graded to be finished. A course without such a quiz gives none.
- The student has to ask for it. It is not issued by itself.
- It keeps the student's name, the course title and the instructor's name of that moment. Later changes don't count, and nobody can correct it.
- Each student gets at most one per course. After it is revoked, they can't get another one for that course. Revoking can't be undone.
- The code has 16 capital letters and digits and can't be guessed. Anyone who has it sees the names, the title, the date and whether it was revoked.
- `certificate_status` in the list of the student's courses says what is possible. New lessons don't affect a certificate that was already issued.
- The API sends only data: no PDF, no picture, no email and no notification. It has no list of certificates for admins.

## Decided

| Question | Decision, 2026-12-30 |
|---|---|
| Is the name checked before issuing? | Yes. The student sees it first, can change it in the profile, and confirms that it is final |
| How is the certificate saved as a file? | With the browser's print window, which can also save a PDF. No new package |
| Where do admins revoke? | On their own page with a field for the code |
| When does the course page promise a certificate? | Only if the course has a quiz |

## Do

- Show students that a certificate is ready, where they finish the course and in My learning.
- Say before issuing that the name is final.
- Show clearly on the certificate page when a certificate was revoked.
- Print one clean page with a link and a QR code to check it.

## Don't

- Don't work out from the percentage whether a certificate is ready. Only `certificate_status` counts.
- Don't show the reason for revoking to anyone, and don't suggest that the student will see it.
- Don't let search engines list certificate pages, because they contain names.
- Don't write that the identity of the student was checked. Students enter their name themselves.
- Don't add a page "My certificates", sharing buttons for social networks, or a certificate in the bell.
- Don't add npm packages, and don't change the API.

## Rules

### A. Everyone: The certificate page

1. `/certificates/{code}` shows the certificate without signing in: the website's name, "Certificate of completion", the student, the course, the instructor, the date and the code.
2. Next to it, the page says that this website issued the certificate and that it is valid.
3. A revoked certificate says first, in words and not only in color, that it was revoked and is no longer valid. The details stay readable, but it doesn't look like a valid certificate and can't be printed with the button. No reason is shown.
4. An unknown code says that no certificate has this code, and to check the link for mistakes. Small letters in the code are read as capital letters.
5. If the certificate can't be loaded, the page says so and offers "Try again". It never says "not valid" or "not found" because of a failure.
6. "Print or save as PDF" opens the browser's print window. The print has only the certificate, on one A4 page in landscape, with the address of this page and a QR code of it. It is readable when the browser prints no background colors.
7. "Copy link" copies the address of the page and confirms it.
8. The date is the one in Vietnam, for everyone. So a certificate never shows two different dates.
9. Search engines are told not to list the page. The title of the browser tab has no names.

### B. Students: Getting the certificate

10. In My learning, each course shows what its status allows:

    | Status | On the card |
    |---|---|
    | `READY` | "Get certificate" |
    | `ISSUED` | "View certificate", a link to its page |
    | `REVOKED` | "Certificate revoked" |
    | `IN_PROGRESS`, `NOT_AVAILABLE` | Nothing |

11. The lesson page shows the same for `READY` and `ISSUED`, above the lesson. It appears without a reload when the student finishes the last item. Staff who look at the course don't see it.
12. "Get certificate" opens a dialog with the course and the name as it will be printed. It says that the name can't be changed afterwards, and has a link to the profile. Nothing is issued before the student confirms.
13. If the first or last name is missing, the dialog says so and offers only the link to the profile.
14. After confirming, the certificate page opens. My learning shows "View certificate" from then on.
15. If the API refuses, the dialog says why, and the status is loaded again: there are new lessons or quizzes to finish, the certificate was revoked, or the course gives none.
16. If no answer arrives, the dialog says that the certificate may have been issued. Trying again is safe, because the API returns the same one.

### C. Everyone: The course page

17. The list of what the course contains has "Certificate when you finish everything" if at least one of its sections has a quiz.

### D. Admins: Revoking

18. "Certificates" is in the admin menu after "Students". Only admins can open it. Instructors get "No access".
19. A field takes the code or the whole link of a certificate. Spaces around it are removed, and small letters become capital letters. Text that is neither is refused at the field, and nothing is sent.
20. The page then shows student, course, instructor, date, code and "Valid" or "Revoked", with a link to the certificate page. An unknown code says that there is none.
21. "Revoke" is offered only for a valid certificate. It asks for a reason, required and with at most 255 characters. The dialog names the student and the course. It says that this can't be undone, that the student can't get another certificate for this course, and that nobody sees the reason on the website.
22. After revoking, the page shows "Revoked" and a message confirms it. Students get no message from the website. The dialog says so, in case the admin wants to tell them.
23. The code is not put into the address of the admin page.

### E. All parts

24. A double click sends one request.
25. After a failure, everything typed is still there.
26. Long names and titles break neither a page nor the print. HTML in them is shown as text.
27. All texts exist in English and Vietnamese. The certificate uses the language of the person who looks at it. The names and the title stay as saved.

## Notes for the implementation

- **The status comes from `GET /learning-course/student`.** `LearningCourseItem` needs `certificateStatus` and `certificateCode`. The lesson page already loads this list again after each finished item. Its query returns only the percentage today, so rule 11 needs the certificate fields as well.
- **The dialog is used by My learning and the lesson page,** which are two features. So it belongs to the shared folders.
- **The name of rule 12** comes from the signed-in user. Another tab may have changed it. The certificate page shows what was really saved.
- **The certificate page needs no entry in the lists of `src/proxy.ts`.** `/admin/certificates` goes into `ADMIN_ONLY_PREFIXES`.
- **An old sign-in cookie** must not keep anyone from seeing a certificate. Check that the page works with one.
- **The API compares codes exactly.** Rules 4 and 19 change the case first. Real codes have no 0, O, 1 or I, but don't check for that. The guide promises only 16 capital letters and digits.
- **Rule 6:** use print styles, and the package `qrcode.react`, which 007 already uses. The address comes from the browser, so no new setting is needed. Header, footer and buttons must not be printed.
- **Rule 8:** use the time zone `Asia/Ho_Chi_Minh`, not the one of the account.
- **Rule 17:** `sections` of the course has the quizzes, with their `type`.
- **Existing parts:** `ReasonDialog`, `Alert`, `LoadErrorAlert`, `CopyableFacts`, `Badge`, `useSubmitOnce`.
- Texts are needed for `certificate_not_ready`, `certificate_not_available`, `certificate_revoked`, `certificate_not_found` and `student_name_required`. The number of unfinished items is only in the API's sentence, so leave it out.
- After issuing, load the list of the student's courses again.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Certificate page with print and link | 1 to 9 |
| 2 | Getting it in My learning and on the lesson page, line on the course page | 10 to 17 |
| 3 | Admin page to revoke | 18 to 23 |

Rules 24 to 27 count for all. PR 2 needs PR 1, because it opens that page. PR 3 needs PR 1 for the link in rule 20.

## Done when

Checked in the browser against a fake API. The points marked "real API" need the real one.

**Every pull request**

- [ ] `npm run typecheck`, `npm run lint` and `npm run build` pass.
- [ ] The pages work at 360, 768 and 1280 px, in both languages, and with only the keyboard.
- [ ] A double click on each button that sends something sends one request.
- [ ] A name of 41 characters, a title of 255 characters and HTML in both break nothing.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] The page opens without signing in, as a student, as an instructor, as an admin, and with an old sign-in cookie.
- [ ] A revoked certificate says so before anything else, and has no print button.
- [ ] An unknown code, a code that is too short and one with small letters are handled as in rule 4.
- [ ] If the API doesn't answer, the page offers "Try again" and doesn't call the certificate invalid.
- [ ] The print is one A4 page in landscape, in Chrome and Edge, with and without background colors, also with the longest title.
- [ ] The QR code on the print opens the same page on a phone.
- [ ] A certificate issued at 18:00 UTC shows the next day, also in a browser with another time zone.
- [ ] The page tells search engines not to list it, and the tab title has no name.

**PR 2**

- [ ] Each of the five statuses shows what rule 10 says.
- [ ] Finishing the last lecture, and passing the last quiz, shows "Get certificate" on the lesson page without a reload.
- [ ] Closing the dialog issues nothing. Confirming opens the certificate with the right name.
- [ ] A student without a last name is sent to the profile, and can get the certificate afterwards.
- [ ] A course with a quiz has the line on its page, and one without doesn't.
- [ ] A real finished course gives a certificate. (real API)

**PR 2: two things at the same time**

- [ ] The instructor adds a lesson while the dialog is open: the dialog says that there is something new to finish, and the button is gone after closing.
- [ ] The certificate is requested in two tabs: both open the same one.
- [ ] The answer gets lost: the dialog says that it may have been issued, and trying again opens it.
- [ ] An admin revokes it while My learning is open: "View certificate" opens a page that says "revoked", and a reload shows "Certificate revoked".

**PR 3**

- [ ] The code, the code in small letters with spaces around it, and the whole link find the same certificate.
- [ ] An empty field and other text are refused at the field. An unknown code says that there is none.
- [ ] No reason, one of only spaces and one of 256 characters can't be sent.
- [ ] After revoking, this page and the certificate page show it, and "Revoke" is gone.
- [ ] An instructor who opens `/admin/certificates` gets "No access".
- [ ] The code is not in the address of the admin page, and the reason is not on the certificate page.

**PR 3: two things at the same time**

- [ ] Two admins revoke the same certificate: both see "Revoked", and no error is shown. The API keeps the first reason.
- [ ] The answer to "Revoke" gets lost: the page says that it may have been saved, and trying again works.

## Before it goes live

- The API's script `docs/sql/add_learning_certificates.sql` must have run, with the old version of the API stopped. It merges duplicate rows, so **back up the database first**.
- The script makes students take quizzes again that they finished before the API checked the answers. Tell them, because their percentage can go down.
- **Keep the address of the website.** Printed certificates have it on them. If it changes later, the old address must lead to the new one.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **The date on every certificate is the one in Vietnam** (rule 8), not the one of the person who looks at it.
2. **The certificate has no fixed language** (rule 27). A Vietnamese student prints it in English after switching the website to English.
3. **There is no page "My certificates".** My learning already shows each one, because courses stay there, also after a refund.
4. **There is no public page to type in a code.** The link and the QR code on the print lead to the right certificate.
5. **Revoked certificates still show the names** (rule 3), so that someone who checks one knows which it is.
6. **Students see that a certificate was revoked, but not why** (rule 10). The API sends no reason.
7. **A course whose quizzes have no question with a correct answer** promises a certificate on its page but gives none. The website can't see this.
8. **New words:** Certificate = Chứng chỉ, Certificate of completion = Chứng nhận hoàn thành khóa học, Get certificate = Nhận chứng chỉ, View certificate = Xem chứng chỉ, Revoke = Thu hồi, Revoked = Đã thu hồi, Valid = Còn hiệu lực, Print or save as PDF = In hoặc lưu PDF. If the website already has a word, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
