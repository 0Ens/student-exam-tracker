const { execSync } = require('child_process');
const path = require('path');
const { TEST_DB } = require('./testDb');

// Recreate the test database from the migrations once before the test run.
// Prisma creates the database first when it does not exist yet.
module.exports = async () => {
  execSync('npx prisma migrate reset --force --skip-seed --skip-generate', {
    cwd: path.join(__dirname, '..', '..'),
    env: { ...process.env, DATABASE_URL: TEST_DB, DIRECT_URL: TEST_DB },
    stdio: 'inherit',
  });
};
