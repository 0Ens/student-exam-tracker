// Smoke test for a running API (WBS 6.3, TC-16).
// Usage: node scripts/smoke.js <api-url> [frontend-url]
//   node scripts/smoke.js https://exam-tracker-api.onrender.com/api https://exam-tracker.vercel.app
// It checks the health endpoint, CORS for the frontend, register, login,
// /me, and adding a course and an exam, then deletes the test course.
// A Render free instance sleeps when idle, so the first call can take ~1 minute.

const [apiUrl, frontendUrl] = process.argv.slice(2);
if (!apiUrl) {
  console.error('Usage: node scripts/smoke.js <api-url> [frontend-url]');
  process.exit(1);
}
const api = apiUrl.replace(/\/$/, '');

let failed = 0;
async function step(name, fn) {
  try {
    const detail = await fn();
    console.log(`ok   ${name}${detail ? ` (${detail})` : ''}`);
  } catch (err) {
    failed += 1;
    console.log(`FAIL ${name}: ${err.message}`);
  }
}

async function call(method, path, { body, token, headers = {} } = {}) {
  const res = await fetch(`${api}${path}`, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(90_000),
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  return { res, data };
}

function expectStatus(res, status) {
  if (res.status !== status) throw new Error(`expected ${status}, got ${res.status}`);
}

async function main() {
  const email = `smoke-${Date.now()}@example.com`;
  const password = 'smoke-password-123';
  let token;
  let courseId;

  await step('health', async () => {
    const started = Date.now();
    const { res } = await call('GET', '/health');
    expectStatus(res, 200);
    return `${Date.now() - started} ms`;
  });

  if (frontendUrl) {
    await step('CORS allows the frontend', async () => {
      const origin = frontendUrl.replace(/\/$/, '');
      const { res } = await call('GET', '/health', { headers: { Origin: origin } });
      const allowed = res.headers.get('access-control-allow-origin');
      if (allowed !== origin && allowed !== '*') throw new Error(`allow-origin is "${allowed}"`);
      return allowed;
    });

    await step('frontend loads, deep link works', async () => {
      const res = await fetch(`${frontendUrl.replace(/\/$/, '')}/courses`);
      expectStatus(res, 200);
      if (!(await res.text()).includes('id="root"')) throw new Error('no app root in the page');
    });
  }

  await step('register', async () => {
    const { res } = await call('POST', '/auth/register', {
      body: { name: 'Smoke Test', email, password },
    });
    expectStatus(res, 201);
  });

  await step('login', async () => {
    const { res, data } = await call('POST', '/auth/login', { body: { email, password } });
    expectStatus(res, 200);
    token = data.token;
  });

  await step('me', async () => {
    const { res, data } = await call('GET', '/auth/me', { token });
    expectStatus(res, 200);
    return data.email;
  });

  await step('add a course', async () => {
    const { res, data } = await call('POST', '/courses', {
      token,
      body: { name: 'Smoke course', code: 'SMK100', credits: 3, term: '2026 Fall' },
    });
    expectStatus(res, 201);
    courseId = data.id;
  });

  await step('add an exam', async () => {
    const { res } = await call('POST', `/courses/${courseId}/exams`, {
      token,
      body: { title: 'Smoke exam', type: 'exam', date: new Date().toISOString(), weight: 30 },
    });
    expectStatus(res, 201);
  });

  await step('dashboard data', async () => {
    const { res } = await call('GET', '/deadlines', { token });
    expectStatus(res, 200);
  });

  await step('delete the test course', async () => {
    const { res } = await call('DELETE', `/courses/${courseId}`, { token });
    expectStatus(res, 204);
  });

  console.log(failed === 0 ? '\nAll checks passed.' : `\n${failed} check(s) failed.`);
  process.exit(failed === 0 ? 0 : 1);
}

main();
