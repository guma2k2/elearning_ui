# 003: Small gaps

**Status:** Do not implement. The [plan](000-plan.md) splits this draft: rules 18 to 25 are now in [003: Shop pages](003-shop-pages.md), rules 1 to 17 go to spec 005. This file is deleted when 005 exists.
**Repository:** `guma2k2/elearning_ui`, branch `development` (written against commit `3902610`)
**API contract:** [`frontend-integration.md`](https://github.com/guma2k2/elearning_api/blob/dev/docs/system-design/frontend-integration.md), called "the guide" below

The API can already do four things that the website does not offer: delete course content, edit a quiz question, filter the search by level, and give the rating of a course in lists. This spec adds them to the existing screens. It is step 3 of the 4 steps in [001](001-connect-client-to-new-api.md). It needs no change in the API.

## Context

The findings come from reading the website, the guide and the API's source. Neither app was run for this spec.

### What is missing today

| Area | Today | Where |
|---|---|---|
| Sections, lectures, quizzes | Can be added and edited, not deleted | `CurriculumTab.tsx` |
| Quiz questions | Can be added. The instructor cannot see, edit or delete them in the editor | `CurriculumTab.tsx`, `QuestionDialog.tsx` |
| Explanation of an answer (`reason`) | Students see it after a quiz, but the form has no field for it | `QuizQuestion.tsx`, `QuestionDialog.tsx` |
| Level in the search | No filter. The cards show the API's text `AllLevel` | `CourseSearchView.tsx`, `CourseCard.tsx` |
| Rating in lists | Not shown, and missing in the type `CourseListItem` | `CourseCard.tsx`, `CourseSearchResult.tsx` |

### Requests

| Action | Request | Error codes to handle |
|---|---|---|
| Delete a section | `DELETE /admin/sections/{id}` | `section_not_found`, `section_has_items` |
| Delete a lecture | `DELETE /admin/lectures/{id}` | `course_not_ready`. A lecture that is already gone gives a success |
| Delete a quiz with its questions | `DELETE /admin/quizzes/{id}` | `quiz_not_found` |
| Edit a question | `PUT /admin/questions/{id}` | `question_not_found`, `answer_not_found`, `invalid_correct_answers` |
| Delete a question with its answers | `DELETE /admin/questions/{id}` | `question_not_found` |
| Delete an answer | `DELETE /admin/questions/{questionId}/answers/{answerId}` | `question_not_found`, `answer_not_found`, `invalid_correct_answers` |
| Search by level | `GET /courses/search?level=Beginner&level=Expert` | An unknown level gives `invalid_enum_value` |

All of them except the search also return `course_under_review` while the course is under review.

### Traps in the API

- **Answers left out of a `PUT` are kept, and still count as correct answers.** Leaving an answer out does not delete it.
- **The response of the `PUT` has only the answers that were sent,** and `answers` comes in no fixed order.
- **`course_not_ready`:** a course on sale keeps at least one lecture with a video.
- **Progress:** `percent_finished` counts only lectures and quizzes that still exist. So the percentage of a student can go up or down after a delete. The website changes nothing for this.
- The guide lists a known issue: editing a question fails with `bad_request` when the quiz id is above 127, and the same for a section and its course id. The source in commit `d2b478b` compares the ids correctly, so this looks fixed. Try it before merging PR 2.

## Decided

| Question | Decision, 2026-12-29 |
|---|---|
| When is an answer deleted that is removed while editing a question? | Right away, after asking. It is one request per answer and does not wait for "Save question" |
| Does the question form get a field for the explanation? | Yes, optional, for new and existing questions, up to 2,000 characters |
| How does the level filter work? | Checkboxes that can be combined, with an exact match. "Beginner" does not include courses for all levels |
| What does a card show for a course without published reviews? | No rating line |

## Do

- Let owners and admins delete a section, lecture, quiz, question or answer, and edit a question.
- Ask before every delete, with the `ConfirmDialog` and the rules 13 to 15 of [002](002-apply-design-system.md).
- Show the questions of a quiz in the course editor.
- Add a level filter to the search, and ratings to the course lists.

## Don't

- Don't add drag and drop, or a way to move a lecture to another section. `number` stays the position.
- Don't delete a section together with its lectures and quizzes. The API refuses it.
- Don't add undo. The API has no endpoint for it.
- Don't add filters other than level, and no sorting.
- Don't calculate a rating in the browser for lists. Use `average_rating` and `rating_count`.
- Don't add ratings to the cart, checkout, orders, My learning or the admin course list.
- Don't change the rules of 001 on course status and permissions.
- Don't change the API and don't add npm packages.

## Rules

### A. Deleting course content

1. Every section, lecture, quiz and question in the Curriculum tab has a Delete button. While the course is under review, all buttons that change content are disabled, as today.
2. Each delete asks first and names the item:

| Item | Title | Text | Button |
|---|---|---|---|
| Section | Delete section "Introduction"? | The section will be deleted. | Delete section |
| Lecture | Delete lecture "What is Spring?"? | The lecture will disappear from the course, also for students who own it. | Delete lecture |
| Quiz | Delete quiz "Check your knowledge"? | The quiz and its questions will disappear from the course, also for students who own it. | Delete quiz |
| Question | Delete this question? | The question and its answers will be deleted for good. | Delete question |
| Answer | Delete this answer? | The answer will be deleted for good. | Delete answer |

3. A toast confirms the success: "Section deleted.", "Lecture deleted.", "Quiz deleted.", "Question deleted." or "Answer deleted."
4. The course is loaded again after every delete, also after a failed one, because someone else may have changed it first.
5. The website uses its own text for these codes:

| Code | Text |
|---|---|
| `section_has_items` | Delete the lectures and quizzes of this section first. |
| `course_not_ready`, when deleting or saving a lecture | This is the last video of a course on sale. Stop selling the course first. |
| `invalid_correct_answers`, when deleting an answer | The question needs this correct answer. Mark another answer as correct and save the question first. |
| `invalid_correct_answers`, when saving a question | The number of correct answers does not fit the type. Someone else may have changed this question. |
| `section_not_found`, `quiz_not_found`, `question_not_found`, `answer_not_found` | This section (quiz, question, answer) does not exist anymore. |

   Submitting a course for review keeps the API's own text for `course_not_ready`, because it lists what is missing.

### B. Questions in the editor

6. A quiz in the Curriculum tab shows its number of questions, such as "3 questions", and opens to a list of them. It is closed at first. Each question shows its text, its type, and an Edit and a Delete button. The list can also be opened while the course is under review.
7. A quiz without questions says "No questions in this quiz yet."

### C. Question form

8. "Add question" and "Edit question" use the same form: question, type, and for each answer its text, "Correct" and "Explanation (optional)".
9. The form has four answer rows, as today: A and B are required, C and D are optional. A question with more than four stored answers shows all of them. Stored answers are sorted by `id`, so their order does not change between two visits.
10. "Save question" sends every stored answer with its `id`, and every new answer without one. Rows without text are left out only when they are new. A stored answer with an empty text shows "Write this answer." and nothing is sent, because the API would keep the old text.
11. A new row that has an explanation or is marked "Correct" but has no text shows the same message.
12. The checks of today stay: exactly 1 correct answer for a single choice, at least 2 for a multiple choice, at most 2,000 characters for each text. An old question without a correct answer can be opened, and needs one before it can be saved.
13. Only a stored answer has a delete button. It is disabled when the question has only two stored answers, because A and B are required.
14. Deleting an answer sends only that request. The dialog stays open, and all other text that was typed and not saved stays. Only the row of the deleted answer goes.
15. The API checks what is stored, not what is typed. So deleting the only correct answer is refused until another one is marked **and saved**.
16. While the question is saved or an answer is deleted, the form cannot be sent a second time or closed. If saving fails, the dialog stays open with everything that was typed.
17. Esc, a click outside and the X in the question "Delete this answer?" close only that question, not the form behind it. Today Esc closes all open dialogs at once.

### D. Level filter

18. The search has a filter "Level" with the checkboxes Beginner, Intermediate, Expert and All levels. Nothing checked means no filter.
19. The checked levels are in the address as repeated `level`, such as `?level=Beginner&level=Expert`, so a link and the back button keep them. They are combined with all other filters.
20. Changing the level goes back to the first page. "Reset filters" clears it too.
21. An unknown level in the address is ignored and not sent.
22. Wherever visitors see a level, `AllLevel` is shown as "All levels": course cards, search results and the course page. The words come from `COURSE_LEVELS`.

### E. Ratings in lists

23. The cards on the home page and the search results show the average with one decimal, the stars and the number of reviews, with `StarRating`.
24. With `rating_count` 0 the line is left out.
25. Lists can be up to 5 minutes behind the course page. That is accepted, and no text explains it.

## Notes for the implementation

- **File size:** `CurriculumTab.tsx` has about 200 lines. Move the section and the quiz with its questions into their own components, so that no file gets above 300 lines.
- **`handleCourseError`** reloads the course only for some codes. Rule 4 needs it for every failed delete.
- **After a reload the form gets new data.** Don't reset the question form with it, or rule 14 breaks.
- **Two dialogs:** place the `ConfirmDialog` outside the panel of the form's dialog, or both keep the Tab key. Fix Esc in `Dialog` itself, so it works for every pair of dialogs.
- **Unknown levels** are removed in `src/app/(public)/courses/search/page.tsx`, where the address is read.
- **The design's `CourseCard` has no rating.** This spec adds it on purpose.

## Pull requests

| PR | Content | Rules |
|---|---|---|
| 1 | Level filter and ratings | 18 to 25 |
| 2 | Deleting course content, questions in the editor, question form | 1 to 17 |

They do not depend on each other. Each one can be deployed alone.

## Done when

The client has no automated tests, so check these by hand against the API on `dev`, at 360px, 768px and 1280px. Name in the pull request everything you could not try. `npm run typecheck`, `npm run lint` and `npm run build` pass for both pull requests.

**PR 1**

- [ ] Beginner and Expert together show the courses of both levels and no others.
- [ ] The level works together with keyword, category, rating and price. On page 2, changing the level goes to page 1.
- [ ] Reloading the page, sharing the link and the back button keep the levels.
- [ ] `?level=Wrong` shows all courses and no error. `?level=Wrong&level=Expert` shows only Expert.
- [ ] No page for visitors shows the text `AllLevel`.
- [ ] A course with 2 published reviews of 4 and 5 stars shows 4.5 and (2). A course without published reviews has no rating line.
- [ ] A screen reader reads the rating, such as "4.5 out of 5 stars".

**PR 2: deleting**

- [ ] Section, lecture, quiz, question and answer: each delete asks first, and Cancel sends nothing.
- [ ] A double click on the red button sends one request.
- [ ] A section with a lecture is refused with the text of rule 5, and is still listed. After its last item is deleted, it can be deleted.
- [ ] The last lecture with a video of a published course is refused with the text of rule 5. After "Stop selling" it works.
- [ ] With the API stopped, the dialog stays open, a message is shown, and a second try works when the API is back.
- [ ] While the course is under review, nothing can be deleted or edited, but the questions can be read.

**PR 2: question form**

- [ ] Opening a question and saving it without a change keeps every text, explanation, correct mark and the number of answers.
- [ ] Changing the correct answer of a single choice from A to B works in one save.
- [ ] Changing the type to multiple choice needs a second correct answer before it can be saved.
- [ ] Emptying a stored answer shows a message and sends nothing.
- [ ] A question with 5 stored answers shows and saves all 5.
- [ ] After changing the question text without saving, deleting answer C keeps the changed text.
- [ ] Deleting the only correct answer is refused. After marking and saving another one, it works.
- [ ] Esc in "Delete this answer?" closes only that question. The typed text is still there.
- [ ] A student sees a new explanation after sending the quiz.
- [ ] Editing a question works with a quiz id above 127.

**PR 2: two people at the same time**

- [ ] Two tabs delete the same section: the second one sees "This section does not exist anymore.", and the list no longer shows it. The same for a quiz and a question.
- [ ] Two tabs delete the same lecture: both see a success, and the list no longer shows it.
- [ ] One tab deletes answer C while the other has the form open: saving in the second tab shows "This answer does not exist anymore." and keeps the typed text.
- [ ] One tab adds a second correct answer to a single choice question while the other has the form open: saving in the second tab shows the text of rule 5.
- [ ] Another tab submits the course for review: a delete in this tab shows that the course is under review, and the buttons become disabled.

## Please check

These are proposals, not decisions. They hold if you approve the spec without a comment.

1. **At least two answers (rule 13).** The API allows fewer. The limit comes from today's form.
2. **At most four answers for a new question (rule 9).** The API has no limit. This is today's form.
3. **A section with content keeps its Delete button (rule 5).** The API then says why it refuses, like for a course with sections. The alternative is a disabled button, which gives no reason.
4. **The questions are listed below their quiz (rule 6),** closed at first. There is no design for this.
5. **"All levels" instead of `AllLevel` (rule 22)** was not in the plan. Without it the filter and the cards use different words.

## Open questions

None. If something is unclear during the work, ask thuan and don't guess.
