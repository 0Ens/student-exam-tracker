import { day } from '../support/e2e';

describe('Search and filter (FR6)', () => {
  beforeEach(() => {
    cy.registerByApi().then((user) => {
      const { token } = user;
      cy.createCourse(token, { name: 'Algorithms', code: 'SWE212' }).then((course) => {
        cy.createExam(token, course.id, {
          title: 'Midterm',
          type: 'exam',
          date: day(3),
          weight: 30,
        });
        cy.createExam(token, course.id, {
          title: 'Homework 1',
          type: 'assignment',
          date: day(4),
          weight: 10,
        });
      });
      cy.createCourse(token, { name: 'History', code: 'HIS101' }).then((course) => {
        cy.createExam(token, course.id, { title: 'Essay', type: 'exam', date: day(6), weight: 20 });
      });
    });
  });

  it('TC-12: filters by course and by type "exam"', () => {
    cy.visit('/search');
    cy.get('select[name=courseId]').select('SWE212 Algorithms');
    cy.get('select[name=type]').select('exam');
    cy.get('form[aria-label="Search filters"]').contains('button', 'Search').click();

    cy.get('[aria-label=Results] li').should('have.length', 1).and('contain', 'Midterm');
  });

  it('TC-13: shows a message when nothing matches', () => {
    cy.visit('/search');
    cy.get('input[name=q]').type('physics');
    cy.get('form[aria-label="Search filters"]').contains('button', 'Search').click();

    cy.contains('No results');
  });
});
