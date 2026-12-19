const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const { User } = require('../src/models');
const browserSecurity = require('../src/middleware/browserSecurity');
const { errorHandler } = require('../src/middleware/errorHandler');

test('five login flows with isolated database and Google provider fixtures', async (t) => {
  process.env.NODE_ENV = 'production';
  process.env.JWT_SECRET = 'isolated-login-test-secret';
  process.env.GOOGLE_CLIENT_ID = 'test-client.apps.googleusercontent.com';
  const user = {
    _id: '507f1f77bcf86cd799439011', name: 'Test Student',
    email: 'login-test@example.com', role: 'student', googleId: 'test-google-id',
    passwordHash: await bcrypt.hash('Test-password-123!', 10),
  };
  t.mock.method(User, 'findOne', async ({ email }) => email === user.email ? user : null);
  t.mock.method(User, 'findById', (id) => ({
    select: () => id === user._id ? { ...user, passwordHash: undefined } : null,
  }));
  t.mock.method(OAuth2Client.prototype, 'verifyIdToken', async ({ idToken, audience }) => {
    assert.equal(audience, process.env.GOOGLE_CLIENT_ID);
    if (idToken !== 'fixture-provider-credential') throw new Error('Rejected by provider fixture');
    return { getPayload: () => ({ sub: user.googleId, email: user.email, email_verified: true, aud: audience }) };
  });
  const app = express();
  app.use(express.json());
  app.use(browserSecurity(['https://www.learnium.in']));
  app.use('/api/auth', require('../src/routes/authRoutes'));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  const base = `http://127.0.0.1:${server.address().port}/api/auth`;
  const post = (path, body, cookie) => fetch(`${base}${path}`, {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', 'X-Learnium-Request': '1',
      Origin: 'https://www.learnium.in', ...(cookie ? { Cookie: cookie } : {}) },
  });
  let cookie;

  await t.test('1. email login issues a secure cookie without returning credentials', async () => {
    const res = await post('/login', { email: ' LOGIN-TEST@example.com ', password: 'Test-password-123!' });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.user.email, user.email);
    assert.equal(body.token, undefined);
    assert.equal(body.user.passwordHash, undefined);
    const header = res.headers.get('set-cookie');
    for (const attribute of ['HttpOnly', 'Secure', 'SameSite=Lax', 'Path=/api']) assert.ok(header.includes(attribute));
    cookie = header.split(';')[0];
  });
  await t.test('2. wrong password is rejected without a session', async () => {
    const res = await post('/login', { email: user.email, password: 'incorrect-password' });
    assert.equal(res.status, 401);
    assert.equal(res.headers.get('set-cookie'), null);
    assert.deepEqual(await res.json(), { message: 'Invalid email or password' });
  });
  await t.test('3. Google handler accepts provider-verified identity and rejects provider failure', async () => {
    const res = await post('/google', { idToken: 'fixture-provider-credential' });
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('set-cookie'));
    assert.equal((await res.json()).token, undefined);
    const rejected = await post('/google', { idToken: 'rejected-fixture' });
    assert.equal(rejected.status, 401);
    assert.equal(rejected.headers.get('set-cookie'), null);
  });
  await t.test('4. a fresh request restores the user from the session cookie', async () => {
    assert.ok(cookie);
    const res = await fetch(`${base}/me`, { headers: { Cookie: cookie } });
    assert.equal(res.status, 200);
    assert.equal((await res.json()).user.email, user.email);
    assert.match(res.headers.get('cache-control'), /no-store/);
    assert.equal((await fetch(`${base}/me`)).status, 401);
  });
  await t.test('5. logout clears the cookie and requests without it are unauthenticated', async () => {
    const res = await post('/logout', {}, cookie);
    assert.equal(res.status, 200);
    const cleared = res.headers.get('set-cookie');
    assert.match(cleared, /learnium_session=;/);
    assert.match(cleared, /Expires=Thu, 01 Jan 1970/);
    assert.match(cleared, /Path=\/api/);
    const afterLogout = await fetch(`${base}/me`, { headers: { Cookie: cleared.split(';')[0] } });
    assert.equal(afterLogout.status, 401);
  });
});
