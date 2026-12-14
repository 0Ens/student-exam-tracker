// TC-15 (automated part): the main pages fit a phone screen without
// side scrolling, and the menu with the log out button stays visible.
const pages = ['/', '/courses', '/search'];

describe('Layout on a phone (TC-15)', () => {
  beforeEach(() => {
    cy.viewport(375, 812);
    cy.registerByApi();
  });

  pages.forEach((page) => {
    it(`${page} has no horizontal scroll on a 375px screen`, () => {
      cy.visit(page);
      cy.contains('button', 'Log out').should('be.visible');
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(375);
      });
    });
  });
});
