# 005: Instructor area

**Status:** Approved by thuan on 2026-12-29
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `5405b07`)
**Screens:** [E-Learning main screens](https://claude.ai/artifact/6m6Z6tHk16q8nHWjxDHYZy) (version `1798472512-3dea`), called "the design" below
**API contract:** `docs/system-design/frontend-integration.md` in `guma2k2/elearning_api`, branch `dev`, commit `a4e6b44`, called "the guide" below

The pages where instructors work get the layout of the design and both languages. The new course editor works on the page instead of in dialogs. It can also delete, move and edit content, which the website can't do today. Admins use the same editor. This spec follows [004](004-student-account-and-learning.md) and needs no change in the API.

## Context

The findings come from reading the design, the code, the guide and the API's source. No app was run.

### Pages

| Page | Address | Who gets the new page | Screens in the design (`project/`) |
|---|---|---|---|
| Menu and top bar | all below | Instructors | `TeachSide`, `TeachTop` |
| My courses, new course | `/admin/courses` | Instructors | `Teach`, `Teach-new` |
| Course editor | `/admin/courses/edit/{id}` | Instructors and admins | `TeachCourse` and its variants |
| Dashboard | `/admin` | Instructors | `Dashboard-instructor` |
| Account settings | `/admin/profile` | Instructors | `TeachProfile` |

The layout for phones is in `project/screens.css`. `TeachEarnings` belongs to 010.

### Where the design and the API differ

| Design | API | This spec |
|---|---|---|
| Filters "Draft" and "Needs changes" | One status for both | One filter, "Draft or needs changes" |
| A move is saved at once | No request for a new order. Each moved item is saved on its own | "Save order", rules 41 to 48 |
| An answer that is removed goes with "Save question" | Answers that are left out are kept, and still count as right | More requests after saving, rule 54 |
| "5 courses, last changed first" | The list is sorted by the course itself. Editing a lesson doesn't move it | "5 courses", without the order |
| Delete is only a choice in the menu | A course in an order, a cart or a promotion can't be deleted | The API decides, and a message says why |

### What is wrong today

- Sections, lessons, quizzes and questions can't be deleted. Questions can't even be seen or edited after they are added.
- Students see the explanation of an answer, but instructors can't write one.
- Changing the tab in the editor, or closing a dialog, loses typed text without asking.
- An instructor can't edit an answer to a student, only delete it.

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| Who gets the new pages? | The editor is for instructors and admins. The other pages are for instructors. Admins keep today's until 006 |
| Which address do they have? | `/admin`, as today |
| How are "Draft" and "Needs changes" filtered? | Together. Each row shows its own status |
| When is a new order saved? | With a button, "Save order". Until then only this page shows it |

## Do

- Build the pages above like the design, at every width, in both languages.
- Let owners and admins delete, move and edit all content of a course in the editor.
- Ask before typed text is lost.
- Fix the four problems above.

## Don't

- Don't show "Earnings" (010), the bell (009), or two-step sign-in and devices (007), not even disabled.
- Don't change the admin pages, except the editor. Approving, refusing and taking down stay as they are until 006.
- Don't move a lesson to another section. The API can't do it.
- Don't delete a section together with its content. The API refuses it.
- Don't add undo for a delete. The API has no request for it.
- Don't translate what people wrote, and don't show it as HTML.
- Don't change the API and don't add npm packages, also not for dragging or the chart.

## Rules

### A. Menu and top bar

1. Instructors have the menu Dashboard, Courses, Profile. Below 1024px it opens from a button.
2. The top bar has the language menu, as on the website, and the account menu with Profile, "Go to the website" and "Sign out".
3. The language follows 003, rule 2. Dates use the time zone of the account (004, rule 31).
4. Admins keep their menu, in English. Only the editor follows their language.

### B. My courses

5. A row shows cover, title, category, status, price and last change. The last change also counts changes to lessons.
6. The status is "Draft", "Needs changes" (with the admin's reason below the title), "In review" or "On sale". "Needs changes" is a course that is not on sale and has a reason.
7. The search and the filter (All, Draft or needs changes, In review, On sale) are in the address, so reload and back keep them. Changing one goes to page 1. Without a result, the page says "No course found" with "Show all courses". Without any course, it says "Create your first course".
8. The menu of a row depends on the status:

| Status | Menu |
|---|---|
| Draft, needs changes | Edit, Questions, Preview, Submit for review, Delete |
| In review | Open, Questions, Preview, Cancel submission |
| On sale | Edit, Questions, Preview, Stop selling |

9. Submitting, cancelling, stopping and deleting ask first, with the texts of the design. If the API refuses to submit, its message stays readable, because it lists what is missing.
10. If a course can't be deleted, a message says why, for each code: it still has sections, has students, is in an order, in a cart, or in a promotion.
11. "New course" asks for title (at most 60 characters, with a counter), category, level and price. The price is Paid with at least 1 ₫, or Free. A title that is taken gives an error at the field. After creating, the list shows the course and says "Course created. Open it to add lessons."

### C. Editor: head and status

12. The head shows the saved title, the status, "Preview" in a new tab, and the button for the status: "Submit for review", "Cancel submission" or "Stop selling". The last two are only for the owner, as today.
13. While the course is not on sale and not in review, a list shows what is ready: cover image, description, price, a lesson with a video. It counts only what is saved. An item leads to its part. "Submit for review" with something missing sends nothing and says so.
14. "Submit for review" with unsaved changes or an unsaved order sends nothing and says "Save or discard your changes first."
15. A refused course shows the admin's reason. A course on sale says that students see every change as soon as it is saved.
16. In review, everything can be read and nothing can be changed. The owner is told to cancel the submission first.
17. Admins also keep today's buttons for approving, refusing, taking down and marking as checked, with the same rules.
18. The parts are Content, Course page, Learning goals, Questions. The open part is in the address, so a reload keeps it. The old address `/admin/courses/question/{id}` leads to Questions.

### D. Editor: unsaved changes

19. Unsaved is: typed text, a chosen cover, a running upload, or a new order.
20. Opening another lesson or part, "All lessons" on phones, and every link in the menu ask "Leave without saving?" and name the item. Staying keeps everything. Leaving stops an upload. Opening another lesson does not lose a new order, so it doesn't ask for that.
21. Reloading or closing the tab shows the browser's own question.
22. After saving, "Saved." appears next to the button until something is changed.
23. When a save fails, the text stays. When the course is loaded again, typed text and the new order stay too.
24. While something is being saved or deleted, it can't be sent a second time.

### E. Editor: sections and lessons

25. Content has the list on the left and the open item on the right. Below 1024px only one of them is shown.
26. Sections and items are numbered by their place, "2.3 Replace parts with mocks". An item shows its length, "Text", "Empty" or "3 questions".
27. A section has a title and an optional goal, both at most 255 characters. It is added and edited in the list. A new section goes to the end.
28. "Lesson" and "Quiz" add an item at the end of the section. It is stored with "Add lesson" or "Add quiz". Before that, it can't be moved, and the delete button discards it.
29. A lesson has a title (at most 80), a video and a text (at most 20,000), both optional. A lesson with neither can be saved and is marked "Empty".
30. A video is MP4 or WebM up to 2 GB. The upload starts when the file is chosen and shows its progress. The lesson can't be saved until it is done. The new video is used only after saving, and the page says so.
31. If an upload stops, "Try again" starts it from the beginning, and the lesson keeps its old video. "Cancel upload" does the same without a message. Saving again after an error doesn't upload the file again.
32. A video can be replaced or removed. The change counts only after saving.

### F. Editor: deleting content

33. Every delete asks first:

| Item | Title | Text |
|---|---|---|
| Section | Delete "Unit tests"? | You can't undo this. |
| Lesson | Delete "Set up JUnit 5"? | Its video and text are deleted too, also for students who have the course. You can't undo this. |
| Quiz | Delete "First tests"? | Its questions are deleted too, also for students who have the course. You can't undo this. |
| Question | Delete question 2? | You can't undo this. |

34. The menu of a section with content shows "Delete its lessons first" instead of "Delete section", and it is off.
35. The course is loaded again after every delete, also after a failed one.
36. After deleting the open item, no item is open.
37. The website has its own text for these codes:

| Code | Text |
|---|---|
| `section_has_items` | Delete the lessons and quizzes of this section first. |
| `course_not_ready`, when deleting or saving a lesson | This is the last video of a course on sale. Stop selling the course first. |
| `course_under_review` | This course is in review and can't be changed now. |
| `invalid_correct_answers` | The right answers don't fit. Someone else may have changed this question. |
| `section_not_found`, `lecture_not_found`, `quiz_not_found`, `question_not_found`, `answer_not_found` | This section (lesson, quiz, question, answer) does not exist anymore. |

38. Submitting keeps the API's own text for `course_not_ready`.
39. If the open item was deleted elsewhere, saving it shows the text above. The typed text stays until the user leaves it.
40. The progress of students can go up or down after a delete. The website changes nothing for this.

### G. Editor: moving

41. Sections move among sections, items inside their own section. They move by dragging, or with "Move up" and "Move down". On touch screens only the handle drags, so a swipe still scrolls. Esc cancels a drag.
42. A move changes only this page. Above the list, "The new order is not saved yet." appears with "Save order" and "Discard". Moving everything back to its place removes it.
43. The new place is read out by screen readers.
44. "Save order" first loads the course again. It then gives each section and item its place as its number, 1, 2, 3, and sends one request for each one whose number changes, one after the other.
45. These requests carry the stored texts and video, never text that is typed and not saved.
46. If an item was deleted meanwhile, it is left out. If one was added, it goes to the end of its section.
47. While the order is saved, nothing else in the editor can be changed. When it is done, a message says "Order saved."
48. If a request fails, the rest is not sent. The course is loaded again, the new order stays on the page, and a message says "Only a part of the order was saved. Save it again." The next try sends only what is still different.

### H. Editor: quiz and questions

49. A quiz has a title (at most 255) and an optional description (at most 2,000). Its questions appear below once the quiz is saved. Without one, the page says that students can't complete the quiz.
50. Each question shows its kind, its answers with the right ones marked, and the explanations. In review they can be read.
51. A question is added and edited in its place, one at a time: text, "One answer" or "Several answers", and the answers, each with an optional explanation. Every text has at most 2,000 characters.
52. A new question starts with two answers. There can be any number, but not fewer than two. Answers stay in the order in which they were created.
53. Saving needs a question, text in every answer, exactly one right answer for "One answer", and at least two for "Several answers". A message at the form says what is missing. An old question that doesn't fit can be opened, and is corrected before it is saved.
54. "Save question" sends the question with every stored answer. Removed ones are sent as wrong, because the API would count them otherwise. After that, one request deletes each removed answer.
55. If the question was saved but an answer could not be deleted, the form stays open and is filled again with what is stored. A message says "Saved, but an answer could not be deleted. Delete it again." No answer is created twice.
56. "Cancel" on a changed question asks, as in rule 20.

### I. Editor: course page, goals

57. The course page has cover (JPG, PNG or WebP up to 5 MB), title, headline (at most 255), description, category, level and price, with a preview of the card.
58. The learning goals have three lists: what students will learn, requirements, who it is for. A line has at most 255 characters. Empty lines are left out when saving.
59. Saving one part keeps the saved values of the other, because the API replaces the whole course each time.

### J. Editor: questions from students

60. The newest question is first, 20 at a time with "Load more". They can be limited to a section.
61. Each one shows the lesson with its number, the text and all answers. "Answer" opens a field of at most 5,000 characters.
62. People can edit and delete their own answer. Admins can delete every answer, as today. Deleting asks first.
63. Without questions, the page says "No questions yet".

### K. Dashboard

64. Four numbers: orders, students, courses, approved reviews. They count everything, not the chosen period, and the page says "All time".
65. Year and month choose the period for the chart and the table below. "All months" shows 12 months, a month shows its days. The years are the last five.
66. The chart shows a value on hover, on touch and with the keyboard. "Show table" shows the same numbers as a table.
67. "Sales by course" shows course, sold and revenue, highest first. Each part has "Excel" for the chosen period. It is off without a sale.
68. A period without a sale says "Nothing was sold in this period."

### L. Account settings

69. The parts are Profile, Language and time zone, Email, Password. They work like 004, rules 24 to 31, except for "Not specified": staff always have a gender and a date of birth.
70. The page says that students see name and photo, and that statistics use the time zone.
71. A new email needs the current password. The page says before that this signs out everywhere, also here. After it, the sign-in page opens.
72. A new password needs the current one. Its rules are checked while typing. This browser stays signed in, the others are signed out.

### M. Loading and errors

73. As in 003, rule 49: a part that can't be loaded shows an Alert with "Try again", never an empty state.
74. A course that doesn't exist, or belongs to someone else, shows "Course not found" with a link to the courses.

## Notes for the implementation

- **Two versions behind one address:** `/admin`, `/admin/courses` and `/admin/profile` show the page for the role. Decide it on the server, so that the wrong one doesn't appear first.
- **Folder:** the instructor pages can go to `src/features/teach/`. The editor is used by both, but only through its route, so it can go there too. Don't import between `teach` and `admin`: move what both need, such as the course requests, to a shared folder.
- **Settings:** parts of 004's settings are in `features/student`. Move those that are the same to `src/components/`.
- **`EnglishContent`** wraps all of `/admin` today. Only the admin pages and the admin menu keep it, and the editor does not.
- **The new order** is a list of ids per section in the page's state. Items are not unique by id alone: a lesson and a quiz can have the same one.
- **Existing numbers** can repeat or have decimals, so the first "Save order" can send many requests.
- **PUT is a full update.** A lesson needs title, text, video, duration and section, or the API clears them. An old video without a duration is refused, so saving its place can fail.
- **`PUT` of a question** returns only the answers that were sent, and in no fixed order. Load the question again instead of using it.
- **`useSaveLecture`** already uploads with progress and cancel, and keeps the id of a finished upload. It must now upload before saving. An upload must be saved within one day.
- **Links that ask first:** `Link` has `onNavigate`. See the Next.js guide for `link`.
- **File size:** every component stays below 300 lines. `adminApi.ts` and `adminSchemas.ts` are already far above it, so don't add to them.
- **Editing with a quiz or course id above 127:** the guide lists this as a known issue, but the source compares the ids correctly. Try it.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Menu, top bar, my courses, new course | 1 to 11 |
| 2 | Dashboard, account settings | 64 to 72 |
| 3 | Editor: head, course page, goals, questions from students | 12 to 24, 57 to 63 |
| 4 | Editor: sections, lessons, upload, deleting, moving | 25 to 48 |
| 5 | Editor: quiz questions | 49 to 56 |

PR 2 and 3 need PR 1. PR 4 needs PR 3, and PR 5 needs PR 4. In PR 3, Content still shows today's lists and dialogs. In PR 4, adding a question keeps today's dialog. Rules 73 and 74 count for all.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`, at 360px, 768px and 1280px, in both languages. Name in the pull request everything you could not try. `npm run typecheck`, `npm run lint` and `npm run build` pass for every pull request.

**Every pull request**

- [ ] Its pages look like the design at all three widths. No page has a sideways scroll at 360px.
- [ ] No English text is left on its Vietnamese pages, except what people wrote.
- [ ] Everything can be used with the keyboard only. Errors and "Saved." are read out by screen readers.
- [ ] With the API stopped, every part shows an Alert with "Try again" or a message, and typed text stays.
- [ ] An admin still sees today's menu, list, dashboard and profile, and can use them.
- [ ] thuan has checked its Vietnamese texts.

**PR 1**

- [ ] A draft, a refused course, one in review and one on sale each show the status and menu of rules 6 and 8.
- [ ] "Draft or needs changes" shows both kinds and no others. Reload and back keep search, filter and page.
- [ ] A draft with a section can't be deleted, and the message says why. The same for a course in a cart.
- [ ] A price of 0 for a paid course gives an error, and nothing is sent.
- [ ] An instructor sees only their own courses.

**PR 1: two things at the same time**

- [ ] A double click on "Create course" creates one course.
- [ ] A course is submitted in two tabs: the second one gets a message, and the list shows "In review".

**PR 2**

- [ ] The numbers and both Excel files match for a year and for one month, also for February.
- [ ] With the account set to `Asia/Tokyo`, a sale at 23:30 in Vietnam on the last day of a month counts for the next month, in the chart and in the table.
- [ ] After a new email, the sign-in page opens, and the new email works.
- [ ] A wrong current password gives an error at its field, for the email and for the password.
- [ ] A second browser is signed out after a new password, this one stays signed in.

**PR 3**

- [ ] Each item that is missing in rule 13 stops "Submit for review". After saving the last one, it works.
- [ ] Typed text is asked about when changing the part, using the menu and closing the tab. Staying keeps it.
- [ ] Saving the course page keeps the learning goals, and the other way round.
- [ ] An admin can approve, refuse and take down in the editor as before.
- [ ] An old link to `/admin/courses/question/{id}` opens the questions of that course.
- [ ] An answer with `<b>` is shown as typed. After editing it, a student sees the new text.

**PR 3: two things at the same time**

- [ ] Another tab submits the course: saving here gives the message of rule 37, the fields are locked, and nothing is lost before that is read.
- [ ] A course on sale is edited while an admin opens it to check it: the admin's "Mark as checked" is refused, as today.

**PR 4**

- [ ] Section, lesson and quiz: each delete asks first, and Cancel sends nothing.
- [ ] The last lesson with a video of a course on sale can't be deleted, and its video can't be removed. After "Stop selling" both work.
- [ ] A video shows its progress, can be cancelled, and is not used before "Save lesson". With the network off in the middle, "Try again" works.
- [ ] A PDF and a file above 2 GB are refused, and nothing is sent.
- [ ] Moving with the mouse, with a finger and with the buttons all work. A swipe on the list scrolls.
- [ ] After "Save order" and a reload, the order is the same, and every lesson still has its title, text and video. A student sees the same order.
- [ ] A move without "Save order" is gone after "Discard", and sends nothing.
- [ ] With text typed in a lesson and not saved, "Save order" saves only the order, and the text is still in the field.
- [ ] The network fails in the middle of "Save order": rule 48, and the next try finishes it.

**PR 4: two things at the same time**

- [ ] Two tabs delete the same section: the second one says that it does not exist anymore, and the list no longer shows it.
- [ ] Two tabs delete the same lesson: both succeed.
- [ ] A lesson is deleted in one tab and moved in the other: "Save order" works and leaves it out.
- [ ] A lesson is renamed in one tab, and then the order is saved in the other: the new name stays.
- [ ] A double click on "Add lesson" creates one lesson.

**PR 5**

- [ ] Opening a question and saving it unchanged keeps every text, explanation, right answer and the number of answers.
- [ ] Changing the right answer from A to B works in one save.
- [ ] Removing the only right answer and marking another one works in one save. After a reload, the removed one is gone.
- [ ] A question with 6 answers shows and saves all 6.
- [ ] An empty answer gives a message, and nothing is sent.
- [ ] If deleting an answer fails, rule 55 applies, and saving again doesn't create an answer twice.
- [ ] A student sees a new explanation after passing the quiz.
- [ ] Editing works with a quiz id above 127.

**PR 5: two things at the same time**

- [ ] One tab deletes answer C while the other edits the question: saving there says that the answer does not exist anymore, and the text stays.
- [ ] One tab adds a second right answer to a "One answer" question while the other edits it: saving there shows the text of `invalid_correct_answers`.
- [ ] A double click on "Save question" creates one question.

## Please check

thuan approved the spec without a comment, so these proposals are decided.

1. **The browser's back button does not ask** about unsaved changes. Next.js has no safe way to stop it. Links in the page, reloading and closing the tab do ask.
2. **Two people save the order at the same time:** the order can mix, because the API saves one item at a time. Text that someone saves in the same second can also be replaced by the older one. Loading the course again first (rule 44) makes this rare, but only a new request in the API would exclude it.
3. **Students see the order change step by step** on a course on sale, while it is being saved.
4. **Deleting a lesson also says that students lose it** (rule 33). The design only says that it can't be undone.
5. **The number of answers is no longer limited to four** (rule 52), as in the design.
6. **"Course page" and "Learning goals"** replace "Landing page" and "Intended learners", as in the design. "Lesson" replaces "Lecture".
7. **For an admin with Vietnamese,** the editor is Vietnamese and the menu around it is still English until 006.
8. **New Vietnamese words:** Draft = Bản nháp, Needs changes = Cần chỉnh sửa, In review = Đang xét duyệt, On sale = Đang bán, Section = Phần, Learning goals = Mục tiêu học tập, Course page = Trang giới thiệu, Submit for review = Gửi xét duyệt, Stop selling = Ngừng bán, Save order = Lưu thứ tự. If the website already has a word, that one is used.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
