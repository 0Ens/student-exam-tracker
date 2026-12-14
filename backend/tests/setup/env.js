// Loaded before every test file: use a separate database and a fixed secret.
// Start it with "docker compose up -d db" (see the README) or set TEST_DATABASE_URL.
const TEST_DB =
  process.env.TEST_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/exam_tracker_test';

process.env.DATABASE_URL = TEST_DB;
process.env.DIRECT_URL = TEST_DB;
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';
