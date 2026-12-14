// Loaded before every test file: use a separate database and a fixed secret.
const { TEST_DB } = require('./testDb');

process.env.DATABASE_URL = TEST_DB;
process.env.DIRECT_URL = TEST_DB;
process.env.JWT_SECRET = 'test-secret';
process.env.JWT_EXPIRES_IN = '1h';
