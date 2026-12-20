# Test Plan

## Scope

Every functional requirement (FR1-FR7) has at least one test case. Test cases come from the Implementation Plan (section 10.1).

| Level             | Tool                           | Location                     |
| ----------------- | ------------------------------ | ---------------------------- |
| Unit (backend)    | Jest                           | `backend/tests/unit`         |
| API / integration | Jest + Supertest               | `backend/tests/*.test.js`    |
| Unit (frontend)   | Vitest + React Testing Library | `frontend/src/**/*.test.jsx` |
| End-to-end        | Cypress                        | `e2e/cypress/e2e`            |
| Smoke (deployed)  | Node script                    | `backend/scripts/smoke.js`   |
| Manual            | Checklist                      | `docs/manual-test.md`        |

API tests run against a separate PostgreSQL database (`exam_tracker_test`) that is reset before every run, so they never touch development data.

## Test cases

| ID    | Req.     | Test                                        | Expected result                                            | Level         | Status                                      |
| ----- | -------- | ------------------------------------------- | ---------------------------------------------------------- | ------------- | ------------------------------------------- |
| TC-01 | FR1      | Register with a valid e-mail and password   | Account is created, user goes to the dashboard             | API, UI       | Automated, passing                          |
| TC-02 | FR1      | Register with an e-mail that already exists | Error message, no new account                              | API, UI       | Automated, passing                          |
| TC-03 | FR1, FR7 | Open a protected page without logging in    | Access denied                                              | API, UI       | Automated, passing                          |
| TC-04 | FR1      | Log in with a wrong password, then log out  | Error message; after logout the dashboard cannot be opened | API, UI       | Automated, passing                          |
| TC-05 | FR2      | Add, edit and delete a course               | The course list changes correctly                          | API, UI       | Automated, passing                          |
| TC-06 | FR2      | Add a course without a name                 | Error message, nothing is saved                            | API, UI       | Automated, passing                          |
| TC-07 | FR3      | Add an exam with date and weight 30%        | The exam is shown under the course                         | API, UI       | Automated, passing                          |
| TC-08 | FR3      | Total weight of a course is more than 100%  | Error message                                              | API, UI       | Automated, passing                          |
| TC-09 | FR4      | Dashboard with past and future exams        | Sorted by date, past ones marked as overdue                | Unit, API, UI | Automated, passing                          |
| TC-10 | FR5      | Grades 80 (40%) and 60 (60%)                | Course average is 68                                       | Unit, API, UI | Automated, passing                          |
| TC-11 | FR5      | Two courses with different credits          | GPA is calculated using credits                            | Unit, API     | Automated, passing                          |
| TC-12 | FR6      | Filter by course and by type "exam"         | Only matching items are shown                              | API, UI       | Automated, passing                          |
| TC-13 | FR6      | Search for something that does not exist    | "No results" message                                       | API, UI       | Automated, passing                          |
| TC-14 | FR7      | User B tries to open user A's course        | Not allowed, no data is shown                              | API           | Automated, passing                          |
| TC-15 | NFR      | Open the app on a phone and on a laptop     | The layout works on both                                   | E2E, Manual   | Passed (E2E at phone width, manual 20 Dec)  |
| TC-16 | NFR      | After deployment, open the site and log in  | Site works online                                          | Smoke, Manual | Passed (smoke and cold start check, 20 Dec) |

## Current status (20 Dec 2026)

| Suite             | Tests | Result | Coverage                     |
| ----------------- | ----- | ------ | ---------------------------- |
| Backend (Jest)    | 131   | Pass   | 99.4% lines, 92.1% branches  |
| Frontend (Vitest) | 66    | Pass   | -                            |
| E2E (Cypress)     | 12    | Pass   | TC-01-07, 09, 10, 12, 13, 15 |

Test cases TC-01 to TC-14 are automated. TC-07 and TC-08 are tested on the API and on the exams page; the page also blocks a weight over 100% before it calls the API.

- TC-09: the overdue/upcoming rules have unit tests (`deadlines.test.js`), `GET /api/deadlines` has API tests, the dashboard page has UI tests, and Cypress checks the overdue mark in the browser.
- TC-10 and TC-11: the average, letter and GPA rules have unit tests (`grades.test.js`); `GET /api/grades` and `GET /api/courses/:id/grade` have API tests; Cypress enters 80 and 60 and checks "Course average: 68".
- TC-12 and TC-13: `GET /api/exams` (search and filters) has API tests, the search page (`/search`) has UI tests, and Cypress runs both cases against the real API.
- TC-15: Cypress opens the dashboard, courses and search pages at 375 px and checks that nothing scrolls sideways (`layout.cy.js`); the manual checklist covers the laptop view and the keyboard.
- TC-16: `backend/scripts/smoke.js` checks the deployed API and frontend (health, CORS, register, login, a course and an exam).

The Cypress tests run in CI (`e2e` job) against a real PostgreSQL database, the built API and the built frontend. The backend tests also check that they only ever reset a database whose name contains "test".

## Known limitations

- The API runs on Render's free plan, which puts it to sleep after 15 minutes without requests. The first request after that is slow (about 15 seconds when measured on 20 Dec, sometimes longer); later requests are normal.
- The database is on Supabase's free plan, which pauses a project after about a week without use. It has to be resumed in the Supabase dashboard before a demo.

## Entry and exit criteria

- A pull request is merged into `develop` only when lint and all tests pass in CI.
- A release (v1.0) needs all automated test cases passing and the manual checklist done.
- Target coverage: at least 70% on backend services.
