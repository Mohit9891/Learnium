const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const bcrypt = require('bcryptjs');
const { User, Exam, Subject, Chapter, Question } = require('../src/models');
const { setSession } = require('../src/utils/session');
const { schemas, validateQuery, validateBody } = require('../src/middleware/requestSchemas');
const { literalSearch } = require('../src/utils/search');
const { errorHandler } = require('../src/middleware/errorHandler');
const { connectionOptions } = require('../src/config/db');

test('production database connections require verified TLS', () => {
  const uri = 'mongodb+srv://cluster.example/app';
  assert.equal(connectionOptions(uri, true).tls, true);
  for (const query of ['tls=false', 'ssl=false', 'tlsInsecure=true', 'tlsAllowInvalidCertificates=%74rue', 'tlsAllowInvalidHostnames=true']) {
    assert.throws(() => connectionOptions(`${uri}?${query}`, true), /Unsafe database TLS/);
  }
  assert.equal(connectionOptions('mongodb://localhost/app', false).tls, undefined);
});

test('strict body and query schemas reject malformed inputs', () => {
  const id = '507f1f77bcf86cd799439011';
  assert.equal(schemas.login.safeParse({ email: { $ne: null }, password: 'hello' }).success, false);
  assert.equal(schemas.register.safeParse({ name: 'Student', email: 'a@example.com', password: 'valid-password', role: 'admin' }).success, false);
  assert.equal(schemas.password.safeParse({ currentPassword: {}, newPassword: 'valid-password' }).success, false);
  assert.equal(schemas.chapter.safeParse({ name: 'Chapter', subjectId: id, orderIndex: -1 }).success, false);
  assert.equal(schemas.question.safeParse({ chapterId: id, questionText: 'Q', options: [], correctOption: 'A' }).success, false);
  assert.equal(schemas.bulk.safeParse({ chapterId: id, questions: [null] }).success, false);
  assert.equal(schemas.attempt.safeParse({ selectedOption: 'A', timeTakenSec: Infinity }).success, false);
  assert.equal(schemas.mistake.safeParse({ notes: 'x'.repeat(2001) }).success, false);
  assert.equal(schemas.reset.safeParse({ token: 'x', password: 'valid-password' }).success, false);
  assert.equal(literalSearch('(a+)+$').test('(a+)+$'), true);
  assert.equal(literalSearch('(a+)+$').test('aaaaaaaa'), false);
});

test('admin Google gate, audit logs, queries, CSV bounds and CSP report redaction', async (t) => {
  process.env.NODE_ENV = 'production';
  process.env.JWT_SECRET = ['isolated-hardening-test-', 'secret-at-least-32-bytes'].join('');
  process.env.ADMIN_EMAILS = 'admin@example.com';
  const user = { _id: '507f1f77bcf86cd799439011', email: 'admin@example.com', name: 'Admin', role: 'admin', googleId: 'google-id', passwordHash: await bcrypt.hash('Valid-password!', 4) };
  let currentUser = user;
  let writes = 0;
  t.mock.method(User, 'findById', () => ({ select: async () => currentUser }));
  t.mock.method(User, 'findOne', async () => currentUser);
  t.mock.method(User, 'findByIdAndUpdate', () => ({ select: async () => ({ ...user, role: 'student' }) }));
  t.mock.method(User, 'findByIdAndDelete', async () => user);
  for (const model of [Exam, Subject, Chapter]) {
    t.mock.method(model, 'findOneAndUpdate', async () => { writes++; return { _id: user._id }; });
  }
  t.mock.method(Question, 'create', async () => { writes++; return { _id: user._id }; });
  const existingQuestion = new Question({ chapter: user._id, questionText: 'Original?', options: [{ id: 'A', text: 'One' }, { id: 'B', text: 'Two' }], correctOption: 'A' });
  t.mock.method(Question, 'findById', async () => existingQuestion);
  t.mock.method(Question, 'findByIdAndUpdate', async (_id, update) => update);
  const logs = [];
  t.mock.method(console, 'info', (line) => logs.push(JSON.parse(line)));
  const app = express();
  app.use('/api/security', require('../src/routes/securityRoutes'));
  app.use(express.json());
  app.get('/fixture/:method', (req, res) => { setSession(res, user, req.params.method); res.sendStatus(204); });
  app.use('/api', validateQuery);
  app.use('/api/admin', require('../src/routes/adminRoutes'));
  app.use('/api/auth', require('../src/routes/authRoutes'));
  app.get('/api/query', (req, res) => res.sendStatus(204));
  app.post('/api/profile', validateBody(schemas.password), (req, res) => res.sendStatus(204));
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(async () => { server.closeAllConnections(); await new Promise((resolve) => server.close(resolve)); });
  const base = `http://127.0.0.1:${server.address().port}`;
  const session = async (method) => (await fetch(`${base}/fixture/${method}`)).headers.get('set-cookie').split(';')[0];
  const cookie = await session('google');
  const passwordCookie = await session('password');
  const create = (Cookie, data) => fetch(`${base}/api/admin/exams`, {
    method: 'POST', headers: { Cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  const csvHeader = 'examName,subjectName,chapterName,questionText,optionA,optionB,correctOption';
  const csvRow = 'Class 10,Maths,Numbers,One plus one?,Two,Three,A';
  const upload = (content, filename = 'questions.csv', type = 'text/csv') => {
    const form = new FormData();
    form.append('file', new Blob([content], { type }), filename);
    return fetch(`${base}/api/admin/questions/import`, { method: 'POST', headers: { Cookie: cookie }, body: form });
  };

  await t.test('password login and password sessions cannot administer', async () => {
    const res = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: user.email, password: 'Valid-password!' }) });
    assert.equal(res.status, 403);
    assert.equal(res.headers.get('set-cookie'), null);
    assert.equal((await create(passwordCookie, { name: 'Exam' })).status, 403);
    assert.equal(writes, 0);
  });
  await t.test('Google identity requires current role and allowlist membership', async () => {
    currentUser = { ...user, role: 'student' };
    assert.equal((await create(cookie, { name: 'Exam' })).status, 403);
    currentUser = { ...user, email: 'other@example.com' };
    assert.equal((await create(cookie, { name: 'Exam' })).status, 403);
    currentUser = user;
    const res = await create(cookie, { name: 'Exam' });
    assert.equal(res.status, 201);
    assert.equal(writes, 1);
    assert.ok(logs.some((log) => log.event === 'admin_action' && log.route === '/exams' && log.outcome === 'success'));
    assert.equal(JSON.stringify(logs).includes(user.passwordHash), false);
  });
  await t.test('unknown fields, duplicate queries and operator objects are rejected', async () => {
    const before = writes;
    assert.equal((await create(cookie, { name: { $ne: null } })).status, 400);
    assert.equal((await create(cookie, { name: 'Exam', unexpected: true })).status, 400);
    for (const query of ['?page=1&page=2', '?search[$ne]=x', '?page=10001', '?limit=999', '?chapterId=bad', '?status=bad']) {
      assert.equal((await fetch(`${base}/api/query${query}`)).status, 400);
    }
    assert.equal((await fetch(`${base}/api/query?page=1&limit=20`)).status, 204);
    assert.equal(writes, before);
  });
  await t.test('valid CSV imports and logs an audit event', async () => {
    const res = await upload(`${csvHeader}\n${csvRow}`);
    assert.equal(res.status, 201, JSON.stringify(await res.clone().json()));
    assert.equal((await res.json()).imported, 1);
    assert.ok(logs.some((log) => log.event === 'admin_action' && log.route === '/questions/import' && log.outcome === 'success'));
  });
  await t.test('question patch preserves stored options and role changes/deletes are audited', async () => {
    const headers = { Cookie: cookie, 'Content-Type': 'application/json' };
    const updated = await fetch(`${base}/api/admin/questions/${user._id}`, {
      method: 'PATCH', headers, body: JSON.stringify({ explanation: 'Updated explanation' }),
    });
    assert.equal(updated.status, 200, JSON.stringify(await updated.clone().json()));
    assert.equal((await updated.json()).question.options.length, 2);
    const target = '507f1f77bcf86cd799439012';
    assert.equal((await fetch(`${base}/api/admin/users/${target}/role`, {
      method: 'PATCH', headers, body: JSON.stringify({ role: 'student' }),
    })).status, 200);
    assert.equal((await fetch(`${base}/api/admin/users/${target}`, { method: 'DELETE', headers })).status, 200);
    assert.ok(logs.some((log) => log.event === 'admin_action' && log.targetId === target && log.requestedRole === 'student'));
    assert.ok(logs.some((log) => log.event === 'admin_action' && log.targetId === target && log.method === 'DELETE' && log.outcome === 'success'));
  });
  await t.test('CSV extension, MIME, columns, rows, encoding and size are bounded', async () => {
    const before = writes;
    assert.equal((await upload(`${csvHeader}\n${csvRow}`, 'questions.txt')).status, 400);
    assert.equal((await upload(`${csvHeader}\n${csvRow}`, 'questions.csv', 'image/png')).status, 400);
    assert.equal((await upload(`${csvHeader},unexpected\n${csvRow},x`)).status, 400);
    assert.equal((await upload(`${csvHeader},examName\n${csvRow},duplicate`)).status, 400);
    assert.equal((await upload(`${csvHeader}\n${Array(1001).fill(csvRow).join('\n')}`)).status, 400);
    assert.equal((await upload(new Uint8Array([0xff, 0xfe, 0]))).status, 400);
    assert.equal((await upload('x'.repeat(5 * 1024 * 1024 + 1))).status, 413);
    assert.equal(writes, before);
  });
  await t.test('invalid later CSV row prevents all writes', async () => {
    const before = writes;
    const res = await upload(`${csvHeader}\n${csvRow}\nClass 10,Maths,Numbers,Bad answer?,Two,Three,Z`);
    assert.equal(res.status, 400);
    assert.equal(writes, before);
  });
  await t.test('CSP reports accept browser format and omit sensitive URLs', async () => {
    const res = await fetch(`${base}/api/security/csp-report`, {
      method: 'POST', headers: { 'Content-Type': 'application/csp-report' },
      body: JSON.stringify({ 'csp-report': { 'effective-directive': 'script-src-elem', 'blocked-uri': 'https://other.example/secret?token=private', 'document-uri': 'https://www.learnium.in/reset?token=private', 'script-sample': 'private' } }),
    });
    assert.equal(res.status, 204);
    assert.ok(logs.some((log) => log.event === 'csp_violation' && log.blockedOrigin === 'https://other.example'));
    assert.equal(JSON.stringify(logs).includes('private'), false);
  });
});
