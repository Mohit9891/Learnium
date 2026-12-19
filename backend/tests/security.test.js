const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { setSession, clearSession } = require('../src/utils/session');
const auth = require('../src/middleware/authMiddleware');
const browserSecurity = require('../src/middleware/browserSecurity');
const { errorHandler } = require('../src/middleware/errorHandler');

test('cookie authentication, CSRF checks, logout and production error redaction', async () => {
  process.env.NODE_ENV = 'production';
  process.env.JWT_SECRET = 'test-only-session-secret-not-used-in-production';
  const app = express();
  app.use(express.json());
  app.use(browserSecurity(['https://www.learnium.in']));
  app.post('/session', (req, res) => {
    setSession(res, { _id: 'test-user', email: 'test@example.com', role: 'student' });
    res.json({ ok: true });
  });
  app.get('/protected', auth, (req, res) => res.json({ id: req.user.id }));
  app.post('/logout', (req, res) => { clearSession(res); res.json({ ok: true }); });
  app.get('/error', (req, res, next) => next(new Error('private-provider-details')));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.equal((await fetch(`${base}/session`, { method: 'POST' })).status, 403);
    const headers = { Origin: 'https://www.learnium.in', 'X-Learnium-Request': '1' };
    assert.equal((await fetch(`${base}/session`, { method: 'POST', headers: { ...headers, Origin: 'https://other.example' } })).status, 403);
    const signedIn = await fetch(`${base}/session`, { method: 'POST', headers });
    const cookie = signedIn.headers.get('set-cookie');
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /Secure/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, /Path=\/api/);
    assert.match(cookie, /Max-Age=28800/);
    assert.equal((await signedIn.json()).token, undefined);
    assert.equal((await fetch(`${base}/protected`)).status, 401);
    const valid = await fetch(`${base}/protected`, { headers: { Cookie: cookie.split(';')[0] } });
    assert.deepEqual(await valid.json(), { id: 'test-user' });
    const logout = await fetch(`${base}/logout`, { method: 'POST', headers });
    assert.match(logout.headers.get('set-cookie'), /Expires=Thu, 01 Jan 1970/);
    const failed = await fetch(`${base}/error`);
    assert.equal(failed.status, 500);
    assert.deepEqual(await failed.json(), { message: 'Internal server error' });
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});

test('auth rate limits and retired redirect routes work without a database', async () => {
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/auth`;
  try {
    const legacy = await fetch(`${base}/google/callback?code=unused`);
    assert.equal(legacy.status, 410);
    assert.equal(legacy.headers.get('location'), null);
    for (let i = 0; i < 11; i++) {
      const response = await fetch(`${base}/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Learnium-Request': '1', Origin: 'https://www.learnium.in' }, body: '{}',
      });
      assert.equal(response.status, i < 10 ? 400 : 429);
    }
    for (let i = 0; i < 6; i++) {
      const response = await fetch(`${base}/forgot-password`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Learnium-Request': '1' }, body: '{}',
      });
      assert.equal(response.status, i < 5 ? 200 : 429);
    }
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  }
});
