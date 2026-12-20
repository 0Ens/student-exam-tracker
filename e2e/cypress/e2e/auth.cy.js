import { uniqueEmail } from '../support/e2e';

describe('Register, log in and log out (FR1, FR7)', () => {
  it('TC-01: registers a new user and opens the dashboard', () => {
    cy.visit('/register');
    cy.get('input[name=name]').type('Ada Student');
    cy.get('input[name=email]').type(uniqueEmail());
    cy.get('input[name=password]').type('password123');
    cy.contains('button', 'Register').click();

    cy.location('pathname').should('eq', '/');
    cy.contains('h1', 'Hello, Ada Student');
  });

  it('TC-02: shows an error for an e-mail that is already used', () => {
    cy.registerByApi().then((user) => {
      window.localStorage.clear();
      cy.visit('/register');
      cy.get('input[name=name]').type('Someone Else');
      cy.get('input[name=email]').type(user.email);
      cy.get('input[name=password]').type('password123');
      cy.contains('button', 'Register').click();

      cy.get('[role=alert]').should('be.visible');
      cy.location('pathname').should('eq', '/register');
    });
  });

  it('TC-03: sends a visitor without a login to the login page', () => {
    cy.visit('/courses');
    cy.location('pathname').should('eq', '/login');
  });

  it('TC-04: rejects a wrong password, and after logout the dashboard is closed', () => {
    cy.registerByApi().then((user) => {
      window.localStorage.clear();
      cy.visit('/login');
      cy.get('input[name=email]').type(user.email);
      cy.get('input[name=password]').type('wrong-password');
      cy.contains('button', 'Log in').click();
      cy.get('[role=alert]').should('be.visible');

      cy.get('input[name=password]').clear().type(user.password);
      cy.contains('button', 'Log in').click();
      cy.contains('h1', 'Hello');

      cy.contains('button', 'Log out').click();
      cy.location('pathname').should('eq', '/login');
      cy.visit('/');
      cy.location('pathname').should('eq', '/login');
    });
  });
});
