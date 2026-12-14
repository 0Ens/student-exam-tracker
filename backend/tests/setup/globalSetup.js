const { execSync } = require('child_process');
const path = require('path');

const TEST_DB =
  process.env.TEST_DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/exam_tracker_test';

// Recreate the test database from the migrations once before the test run.
module.exports = async () => {
  execSync('npx prisma migrate reset --force --skip-seed --skip-generate', {
    cwd: path.join(__dirname, '..', '..'),
    env: { ...process.env, DATABASE_URL: TEST_DB, DIRECT_URL: TEST_DB },
    stdio: 'inherit',
  });
};
