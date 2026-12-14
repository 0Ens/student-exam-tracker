const { assertTestDatabase } = require('../setup/testDb');

describe('assertTestDatabase', () => {
  it('accepts a database whose name contains "test"', () => {
    expect(() =>
      assertTestDatabase('postgresql://postgres:postgres@localhost:5432/exam_tracker_test'),
    ).not.toThrow();
  });

  it('refuses the dev database and a Supabase database', () => {
    expect(() =>
      assertTestDatabase('postgresql://postgres:postgres@localhost:5432/exam_tracker'),
    ).toThrow('must point to a test database');
    expect(() =>
      assertTestDatabase('postgresql://u:p@aws-0-eu.pooler.supabase.com:6543/postgres'),
    ).toThrow('"postgres"');
  });

  it('refuses an address it cannot read', () => {
    expect(() => assertTestDatabase('not a url')).toThrow('must point to a test database');
  });
});
