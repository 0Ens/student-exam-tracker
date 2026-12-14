# Manual Test Checklist (WBS 5.6)

The automated tests cover TC-01 to TC-14 (see `test-plan.md`). This checklist is
done by hand on the **deployed** site before the v1.0 release, once on a laptop
browser and once on a phone (or the browser's phone view, 375 px wide).

Mark each line with `[x]`, and write any problem in the bug table at the end.

| Run | Date | Tester | Device / browser | Site |
| --- | ---- | ------ | ---------------- | ---- |
| 1   |      |        | Laptop           |      |
| 2   |      |        | Phone            |      |

## 1. Account (FR1, FR7)

- [ ] Register with a new e-mail: the dashboard opens and shows my name.
- [ ] Register again with the same e-mail: an error message, no second account.
- [ ] Log out, then open `/courses` directly: the login page opens.
- [ ] Log in with a wrong password: an error message.
- [ ] Log in correctly, refresh the page: I am still logged in.

## 2. Courses (FR2)

- [ ] Add a course with name, code, credits and term: it is in the list.
- [ ] Try to save a course without a name: an error message, nothing saved.
- [ ] Edit the course: the new values are shown.
- [ ] Delete a course: it is gone, and its exams are gone too.

## 3. Exams and grades (FR3, FR5)

- [ ] Add an exam (40%) and an assignment (60%) to a course.
- [ ] Try to add more weight so the total is over 100%: an error message.
- [ ] Enter grades 80 and 60: the course average is 68.
- [ ] Add a second course with other credits and grades: the GPA on the dashboard uses the credits.

## 4. Dashboard and search (FR4, FR6)

- [ ] An item with a past date and no grade is shown as overdue.
- [ ] Upcoming items are sorted by date, nearest first.
- [ ] Search by title: only matching items are shown.
- [ ] Filter by course and by type "exam": only matching items are shown.
- [ ] Search for text that does not exist: "No results".

## 5. Layout (TC-15)

- [ ] Laptop: the menu is on one line, tables and forms are readable.
- [ ] Phone: no sideways scrolling on any page, the menu and Log out button are visible.
- [ ] Phone: the grades table scrolls on its own, not the whole page.
- [ ] Keyboard only (Tab / Enter): every button and link can be reached and shows a focus outline.

## 6. Online (TC-16)

- [ ] `node backend/scripts/smoke.js <api-url> <frontend-url>`: every line says `ok`.
- [ ] Open a deep link such as `/courses` in a new tab: the page loads (no 404).
- [ ] After the API has slept (15 min idle), the first page still loads, only slower.
- [ ] Another user's course id in the address bar: "not found", no data shown.

## Bugs found (WBS 5.7)

| #   | Page / step | What happened | Severity | Fixed in |
| --- | ----------- | ------------- | -------- | -------- |
|     |             |               |          |          |
