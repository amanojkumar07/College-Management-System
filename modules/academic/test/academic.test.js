import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demo } from '../../../scripts/demo-data.js';
import { testServer } from '../../../scripts/integration-fixture.js';

test('academic HTTP API with real MongoDB', async (t) => {
  const { call, request, login, db } = await testServer(t, true);
  const admin = await login('admin');
  const faculty = await login('faculty');
  const otherFaculty = await login('faculty2');
  const student = await login('student');
  const otherStudent = await login('student2');
  const offering = '/api/offerings/' + demo.offeringId;
  const grade = offering + '/grades/' + demo.studentId;
  const gradeList = offering + '/grades';
  const studentGrades = '/api/students/me/grades';
  const dashboard = '/api/students/me/dashboard';

  let session;
  await t.test('scheduled attendance is restricted to assigned faculty and enrolled students', async () => {
    assert.deepEqual((await call('GET', '/health')).data.modules, ['core', 'academic']);
    const start = new Date(Date.now() - 3600000);
    const { data } = await call('POST', '/api/sessions', admin, {
      offeringId: String(demo.offeringId), startsAt: start.toISOString(),
      endsAt: new Date().toISOString(), room: 'Demo Lab',
    }, 201);
    session = '/api/sessions/' + data._id;
    const record = session + '/attendance/' + demo.studentId;
    await call('PUT', record, otherFaculty, { status: 'PRESENT' }, 403);
    await call('PUT', record, admin, { status: 'PRESENT' }, 403);
    await call('PUT', record, faculty, { status: 'Unknown' }, 400);
    await call('PUT', session + '/attendance/' + demo.otherStudentId, faculty, { status: 'PRESENT' }, 404);
    await call('PUT', '/api/sessions/000000000000000000000001/attendance/' + demo.studentId,
      faculty, { status: 'PRESENT' }, 404);
    const results = await Promise.all(Array.from({ length: 5 }, () => call('PUT', record, faculty, {
      status: 'PRESENT',
    })));
    assert.equal(new Set(results.map(({ data: attendance }) => attendance._id)).size, 1);
    const discarded = await request('PUT', record, faculty, { status: 'LATE' });
    assert.equal(discarded.status, 200);
    await discarded.body.cancel();
    const retry = await call('PUT', record, faculty, { status: 'LATE' });
    assert.equal(retry.data.status, 'LATE');
    assert.equal(retry.data._id, results[0].data._id);
    assert.equal((await call('GET', session + '/attendance', admin)).pagination.total, 1);
    assert.equal((await call('GET', session + '/attendance', student)).data[0]._id, retry.data._id);
    await call('GET', session + '/attendance', otherStudent, undefined, 403);
    assert.equal((await call('GET', '/api/students/me/attendance', otherStudent)).pagination.total, 0);
  });

  await t.test('only assigned faculty edits and publishes while student feeds hide drafts', async () => {
    await call('PUT', grade, admin, { marks: 80, maxMarks: 100 }, 403);
    await call('PUT', grade, otherFaculty, { marks: 80, maxMarks: 100 }, 403);
    await call('PUT', grade, student, { marks: 80, maxMarks: 100 }, 403);
    await call('PUT', grade + '/publication', faculty, undefined, 404);
    await call('PUT', grade, faculty, { marks: 11, maxMarks: 10 }, 400);
    await call('PUT', offering + '/grades/' + demo.otherStudentId, faculty,
      { marks: 80, maxMarks: 100 }, 404);
    const draft = await call('PUT', grade, faculty, { marks: 82, maxMarks: 100, letter: 'A' });
    assert.equal(draft.data.status, 'DRAFT');
    assert.equal((await call('GET', gradeList, faculty)).data.length, 1);
    await call('GET', gradeList, student, undefined, 403);
    await call('GET', gradeList, otherFaculty, undefined, 403);
    assert.deepEqual((await call('GET', studentGrades, student)).data, []);
    assert.deepEqual((await call('GET', dashboard, student)).data.publishedGrades, []);
    await call('PUT', grade + '/publication', otherFaculty, undefined, 403);
    const [published, replay] = await Promise.all([
      call('PUT', grade + '/publication', faculty),
      call('PUT', grade + '/publication', faculty),
    ]);
    assert.equal(published.data.publishedAt, replay.data.publishedAt);
    assert.deepEqual(replay.data.statusHistory.map((entry) => entry.status), ['DRAFT', 'PUBLISHED']);
    await call('PUT', grade, faculty, { marks: 83, maxMarks: 100 }, 409);
    const visible = (await call('GET', studentGrades, student)).data;
    assert.equal(visible[0].marks, 82);
    assert.equal(visible[0].publishedBy, undefined);
    assert.equal(visible[0].statusHistory, undefined);
    assert.deepEqual((await call('GET', studentGrades, otherStudent)).data, []);
    assert.equal(await db.collection('grades').countDocuments({ offeringId: demo.offeringId }), 1);
  });

  await t.test('announcements follow audience and dashboard returns only the student’s records', async () => {
    const message = {
      title: 'Faculty planning', message: 'A fictional staff message.', audience: 'FACULTY',
    };
    await call('POST', '/api/announcements', faculty, message, 403);
    const { data } = await call('POST', '/api/announcements', admin, message, 201);
    assert.equal((await call('GET', '/api/announcements?q=planning', faculty)).data[0]._id, data._id);
    await call('GET', '/api/announcements/' + data._id, student, undefined, 404);
    assert.deepEqual((await call('GET', '/api/announcements?audience=FACULTY', student)).data, []);
    const view = (await call('GET', dashboard, student)).data;
    assert.equal(view.offeringCount, 1);
    assert.equal(view.recentAttendance.length, 1);
    assert.equal(view.publishedGrades[0].marks, 82);
    assert.equal(view.upcomingSessions.length, 1);
    assert.equal(view.offerings[0].course.code, 'IT201');
    assert.deepEqual(view.announcements.map((announcement) => announcement.audience), ['ALL']);
    await call('GET', dashboard, faculty, undefined, 403);
  });

  await t.test('enroll, schedule, mark attendance, enter marks and publish end to end', async () => {
    const { data: offer } = await call('POST', '/api/offerings', admin, {
      courseId: String(demo.courseId), facultyId: String(demo.facultyId), term: '2026-2', section: 'E2E',
    }, 201);
    const studentId = String(demo.otherStudentId);
    await call('POST', '/api/enrollments', admin, { offeringId: offer._id, studentId }, 201);
    const { data: lesson } = await call('POST', '/api/sessions', admin, {
      offeringId: offer._id, startsAt: '2026-12-18T12:00:00Z',
      endsAt: '2026-12-18T13:00:00Z', room: 'Lab 3',
    }, 201);
    await call('PUT', '/api/sessions/' + lesson._id + '/attendance/' + studentId,
      faculty, { status: 'PRESENT' });
    const draftPath = '/api/offerings/' + offer._id + '/grades/' + studentId;
    await call('PUT', draftPath, faculty, { marks: 9, maxMarks: 10 });
    assert.deepEqual((await call('GET', studentGrades, otherStudent)).data, []);
    await call('PUT', draftPath + '/publication', faculty);
    const view = (await call('GET', dashboard, otherStudent)).data;
    assert.equal(view.recentAttendance[0].sessionId, lesson._id);
    assert.equal(view.publishedGrades[0].marks, 9);
    assert.equal((await call('GET', dashboard, student)).data.publishedGrades[0].marks, 82);
  });
});
