import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demo, seedDemo } from '../scripts/demo-data.js';
import { testServer } from '../scripts/integration-fixture.js';

test('core HTTP API with real MongoDB', async (t) => {
  const api = await testServer(t);
  const { call, request, login, db } = api;
  const admin = await login('admin');
  const faculty = await login('faculty');
  const student = await login('student');
  const otherStudent = await login('student2');

  await t.test('health, login, expired token, logout and approved CORS origin', async () => {
    const health = await call('GET', '/health');
    assert.equal(health.data.status, 'ok');
    assert.ok(health.data.modules.includes('core'));
    await call('GET', '/api/courses', null, undefined, 401);
    await call('POST', '/api/auth/login', null,
      { email: 'admin@college.example', password: 'incorrect' }, 401);
    const response = await request('OPTIONS', '/api/auth/login', null, undefined, {
      Origin: 'http://localhost:3000', 'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'content-type',
    });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:3000');
    const foreign = await request('GET', '/health', null, undefined, { Origin: 'https://other.example' });
    assert.equal(foreign.headers.get('access-control-allow-origin'), null);
    await foreign.body.cancel();
    const expired = await login('student2');
    const { createHash } = await import('node:crypto');
    const digest = createHash('sha256').update(expired).digest('hex');
    await db.collection('authTokens').updateOne({ digest }, { $set: { expiresAt: new Date(0) } });
    await call('GET', '/api/auth/me', expired, undefined, 401);
    await call('POST', '/api/auth/logout', otherStudent, undefined, 204);
    await call('GET', '/api/auth/me', otherStudent, undefined, 401);
    assert.equal((await call('GET', '/api/auth/me', admin)).data.role, 'ADMIN');
  });

  await t.test('admin sets up department, course, faculty assignment and student enrollment', async () => {
    await call('POST', '/api/departments', faculty, { code: 'CS', name: 'Computing' }, 403);
    const department = (await call('POST', '/api/departments', admin, {
      code: 'cs', name: 'Computing',
    }, 201)).data;
    await call('POST', '/api/departments', admin, { code: 'CS', name: 'Duplicate' }, 409);
    assert.equal((await call('PATCH', '/api/departments/' + department._id, admin, {
      name: 'Computer Science',
    })).data.name, 'Computer Science');
    const course = (await call('POST', '/api/courses', admin, {
      code: 'cs100', title: 'Programming', departmentId: department._id,
    }, 201)).data;
    assert.equal((await call('GET', '/api/courses?q=cs100', student)).data[0]._id, course._id);
    const account = (await call('POST', '/api/users', admin, {
      email: 'new.faculty@college.example', name: 'New Faculty', role: 'FACULTY',
      departmentId: department._id, password: 'A-Fictional-password',
    }, 201)).data;
    assert.equal(account.passwordHash, undefined);
    const offering = (await call('POST', '/api/offerings', admin, {
      courseId: course._id, term: '2026-2', section: 'B', facultyId: account._id,
    }, 201)).data;
    await call('GET', '/api/offerings/' + offering._id, faculty, undefined, 403);
    await call('GET', '/api/offerings/' + offering._id, student, undefined, 403);
    await call('POST', '/api/enrollments', admin, { offeringId: offering._id, studentId: account._id }, 404);
    await call('POST', '/api/enrollments', admin, {
      offeringId: offering._id, studentId: String(demo.studentId),
    }, 201);
    await call('POST', '/api/enrollments', admin, {
      offeringId: offering._id, studentId: String(demo.studentId),
    }, 409);
    assert.equal((await call('GET', '/api/offerings/' + offering._id, student)).data._id, offering._id);
    const roster = await call('GET', '/api/offerings/' + demo.offeringId + '/roster', faculty);
    assert.equal(roster.data[0].student.studentNumber, 'DEMO-001');
    await call('GET', '/api/offerings/' + demo.offeringId + '/roster', student, undefined, 403);
  });

  await t.test('validated timetable, scoped listing and JSON errors', async () => {
    const input = {
      offeringId: String(demo.offeringId), startsAt: '2026-12-17T10:30:00+05:30',
      endsAt: '2026-12-17T11:30:00+05:30', room: 'R8',
    };
    await call('POST', '/api/sessions', admin, { ...input, endsAt: input.startsAt }, 400);
    await call('POST', '/api/sessions', admin, { ...input, offeringId: 'broken' }, 400);
    const { data } = await call('POST', '/api/sessions', admin, input, 201);
    assert.equal(data.startsAt, '2026-12-17T05:00:00.000Z');
    await call('POST', '/api/sessions', admin, input, 409);
    const window = new URLSearchParams({
      from: '2026-12-17T05:00:00Z', to: '2026-12-17T05:01:00Z', limit: '1',
    });
    const found = await call('GET', '/api/sessions?' + window, student);
    assert.equal(found.data[0]._id, data._id);
    assert.equal(found.pagination.total, 1);
    await call('POST', '/api/sessions', admin, '{', 400);
    await call('GET', '/api/courses?unknown=1', admin, undefined, 400);
    assert.deepEqual((await call('GET', '/api/courses?q=%2E%2A', admin)).data, []);
  });

  await t.test('repeat seeding preserves data and database disconnection returns a recoverable error', async () => {
    await seedDemo(db, 'Different-demo-password');
    assert.equal(await db.collection('users').countDocuments({ email: 'admin@college.example' }), 1);
    await login('admin');
    await api.client.close();
    const error = await call('GET', '/api/auth/me', admin, undefined, 503);
    assert.equal(error.error.code, 'DATABASE_UNAVAILABLE');
    await call('GET', '/health', null, undefined, 503);
    const restored = await api.restart();
    await restored.call('GET', '/health');
    assert.equal((await restored.call('GET', '/api/auth/me', admin)).data.role, 'ADMIN');
  });
});
