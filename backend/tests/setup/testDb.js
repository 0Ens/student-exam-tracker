// The database used by the backend tests. Start it with "docker compose up -d db"
// (see the README) or set TEST_DATABASE_URL.
const TEST_DB =
  process.env.TEST_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/exam_tracker_test';

// The tests delete all data and globalSetup resets the schema, so refuse any
// database whose name does not contain "test" (e.g. the dev or Supabase database).
function assertTestDatabase(url) {
  let name;
  try {
    name = decodeURIComponent(new URL(url).pathname.slice(1));
  } catch {
    name = '';
  }
  if (!/test/i.test(name)) {
    throw new Error(
      `TEST_DATABASE_URL must point to a test database (its name must contain "test"), got "${name}"`,
    );
  }
}

assertTestDatabase(TEST_DB);

module.exports = { TEST_DB, assertTestDatabase };
