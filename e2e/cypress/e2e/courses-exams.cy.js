import { day } from '../support/e2e';

describe('Courses, exams, dashboard and grades (FR2-FR5)', () => {
  beforeEach(() => {
    cy.registerByApi().as('user');
  });

  it('TC-05 and TC-06: adds, edits and deletes a course', () => {
    cy.visit('/courses');

    // TC-06: no name -> error, nothing saved
    cy.get('input[name=code]').type('SWE101');
    cy.get('input[name=credits]').type('4');
    cy.get('input[name=term]').type('2026 Fall');
    cy.contains('button', 'Add course').click();
    cy.contains('.error', /name/i).should('be.visible');
    cy.get('.course-list').should('not.exist');

    // TC-05: add, edit, delete
    cy.get('input[name=name]').type('Intro to Software');
    cy.contains('button', 'Add course').click();
    cy.contains('.course-list', 'SWE101');

    cy.get('[aria-label="Edit SWE101"]').click();
    cy.get('.course-list input[name=code]').clear().type('SWE102');
    cy.contains('.course-list button', 'Save').click();
    cy.contains('.course-list', 'SWE102');

    cy.on('window:confirm', () => true);
    cy.get('[aria-label="Delete SWE102"]').click();
    cy.contains('SWE102').should('not.exist');
  });

  it('TC-07 and TC-10: adds exams to a course and shows the average', function () {
    cy.createCourse(this.user.token, { name: 'Databases', code: 'SWE301' }).then((course) => {
      cy.visit(`/courses/${course.id}`);

      // TC-07: an exam with a date and weight 30%
      cy.get('input[name=title]').type('Midterm');
      cy.get('select[name=type]').select('exam');
      cy.get('input[name=date]').type(day(-7));
      cy.get('input[name=weight]').type('40');
      cy.get('input[name=grade]').type('80');
      cy.contains('button', 'Add exam').click();
      cy.contains('.course-list', 'Midterm');

      cy.get('input[name=title]').type('Final');
      cy.get('input[name=date]').type(day(-1));
      cy.get('input[name=weight]').type('60');
      cy.get('input[name=grade]').type('60');
      cy.contains('button', 'Add exam').click();

      // TC-10: 80 x 40% + 60 x 60% = 68
      cy.contains('Course average: 68');
    });
  });

  it('TC-09: the dashboard lists upcoming items by date and marks overdue ones', function () {
    const { token } = this.user;
    cy.createCourse(token, { name: 'Algorithms', code: 'SWE212' }).then((course) => {
      cy.createExam(token, course.id, {
        title: 'Late homework',
        type: 'assignment',
        date: day(-2),
        weight: 10,
      });
      cy.createExam(token, course.id, { title: 'Quiz B', type: 'quiz', date: day(5), weight: 10 });
      cy.createExam(token, course.id, { title: 'Quiz A', type: 'quiz', date: day(2), weight: 10 });
    });

    cy.visit('/');
    cy.get('[aria-label="Overdue items"]').should('have.text', '1');
    cy.get('ul[aria-label=Overdue]').should('contain', 'Late homework');
    cy.contains('h2', 'Upcoming')
      .parent()
      .find('li strong')
      .then((items) => {
        const titles = [...items].map((el) => el.textContent);
        expect(titles.indexOf('Quiz A')).to.be.lessThan(titles.indexOf('Quiz B'));
      });
  });
});
