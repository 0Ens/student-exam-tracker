// Settings that must be right before the API runs in production (WBS 6.1).

const MIN_SECRET_LENGTH = 32;
const EXAMPLE_SECRETS = ['change-me', 'test-secret'];
// DATABASE_URL is used by the app (it may be a pooler, e.g. Supabase port 6543),
// DIRECT_URL by "prisma migrate deploy" (a direct or session connection).
const DATABASE_VARS = ['DATABASE_URL', 'DIRECT_URL'];
const POSTGRES_URL = /^postgres(ql)?:\/\//;

// Returns a list of problems. An empty list means the settings are fine.
// Outside production nothing is checked, so local development stays simple.
function checkProductionEnv(env) {
  if (env.NODE_ENV !== 'production') return [];

  const problems = [];
  for (const name of DATABASE_VARS) {
    if (!env[name]) {
      problems.push(`${name} is not set`);
    } else if (!POSTGRES_URL.test(env[name])) {
      problems.push(`${name} must be a PostgreSQL address (postgresql://...)`);
    }
  }
  const secret = env.JWT_SECRET || '';
  if (EXAMPLE_SECRETS.includes(secret)) {
    problems.push('JWT_SECRET is still the example value');
  } else if (secret.length < MIN_SECRET_LENGTH) {
    problems.push(`JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters`);
  }
  if (!env.CORS_ORIGIN || env.CORS_ORIGIN.trim() === '*') {
    problems.push('CORS_ORIGIN must be the address of the frontend, not *');
  }
  return problems;
}

// CORS_ORIGIN can hold one address or a comma separated list
// (for example the Vercel site and localhost). Empty or * allows every origin.
function corsOrigins(value) {
  if (!value || value.trim() === '*') return '*';
  const list = value
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
  return list.length === 1 ? list[0] : list;
}

// Prints the problems and stops the process. Used at startup.
function exitOnInvalidEnv(env) {
  const problems = checkProductionEnv(env);
  if (problems.length > 0) {
    console.error(`The production settings are not valid:\n- ${problems.join('\n- ')}`);
    process.exit(1);
  }
}

module.exports = { checkProductionEnv, corsOrigins, exitOnInvalidEnv, MIN_SECRET_LENGTH };
