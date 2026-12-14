// Helpers used by the specs. Setup data goes through the API, so every test
// only clicks through the part of the app it checks.

let counter = 0;

// A new e-mail for every user, so runs never clash.
export function uniqueEmail() {
  counter += 1;
  return `e2e-${Date.now()}-${counter}@example.com`;
}

// yyyy-mm-dd for a day relative to today (negative = in the past).
export function day(offset) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

const api = (path) => `${Cypress.env('apiUrl')}${path}`;

// Registers a user through the API and keeps the token like the app does.
Cypress.Commands.add('registerByApi', (name = 'E2E Student') => {
  const user = { name, email: uniqueEmail(), password: 'password123' };
  return cy.request('POST', api('/auth/register'), user).then(({ body }) => {
    window.localStorage.setItem('token', body.token);
    return { ...user, token: body.token };
  });
});

Cypress.Commands.add('createCourse', (token, course) =>
  cy
    .request({
      method: 'POST',
      url: api('/courses'),
      headers: { Authorization: `Bearer ${token}` },
      body: { credits: 3, term: '2026 Fall', ...course },
    })
    .its('body'),
);

Cypress.Commands.add('createExam', (token, courseId, exam) =>
  cy
    .request({
      method: 'POST',
      url: api(`/courses/${courseId}/exams`),
      headers: { Authorization: `Bearer ${token}` },
      body: exam,
    })
    .its('body'),
);
