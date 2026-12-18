import { existsSync } from 'node:fs';
import { ObjectId } from 'mongodb';
import { hashPassword } from '../src/auth.js';

const ids = (prefix) => new ObjectId(prefix.padEnd(24, '0'));
export const demo = Object.freeze({
  adminId: ids('d001'),
  facultyId: ids('d002'),
  otherFacultyId: ids('d003'),
  studentId: ids('d004'),
  otherStudentId: ids('d005'),
  departmentId: ids('d101'),
  courseId: ids('d201'),
  offeringId: ids('d301'),
  enrollmentId: ids('d401'),
  pastSessionId: ids('d501'),
  futureSessionId: ids('d502'),
});

const accounts = [
  [demo.adminId, 'admin@college.example', 'Asha Demo', 'ADMIN'],
  [demo.facultyId, 'faculty@college.example', 'Vikram Demo', 'FACULTY'],
  [demo.otherFacultyId, 'faculty2@college.example', 'Mira Demo', 'FACULTY'],
  [demo.studentId, 'student@college.example', 'Ishan Demo', 'STUDENT', 'DEMO-001'],
  [demo.otherStudentId, 'student2@college.example', 'Leena Demo', 'STUDENT', 'DEMO-002'],
];

export async function seedDemo(db, plaintext) {
  const now = new Date();
  const metadata = { createdAt: now, updatedAt: now, createdBy: demo.adminId };
  const add = (collection, _id, fields) => db.collection(collection).updateOne(
    { _id }, { $setOnInsert: { ...metadata, ...fields } }, { upsert: true },
  );
  await add('departments', demo.departmentId, { code: 'IT', name: 'Information Technology' });
  await Promise.all(accounts.map(async ([_id, email, name, role, studentNumber]) => {
    const profile = { email, name, role, passwordHash: await hashPassword(plaintext) };
    if (role !== 'ADMIN') profile.departmentId = demo.departmentId;
    if (studentNumber) profile.studentNumber = studentNumber;
    await add('users', _id, profile);
  }));
  await add('courses', demo.courseId, {
    code: 'IT201', title: 'Data Structures', departmentId: demo.departmentId,
  });
  await add('offerings', demo.offeringId, {
    courseId: demo.courseId, facultyId: demo.facultyId, term: now.getUTCFullYear() + '-2', section: 'A',
  });
  await add('enrollments', demo.enrollmentId, { offeringId: demo.offeringId, studentId: demo.studentId });
  for (const [sessionId, offset] of [[demo.pastSessionId, -24], [demo.futureSessionId, 24]]) {
    const startsAt = new Date(now.getTime() + offset * 3600000);
    const endsAt = new Date(startsAt.getTime() + 3600000);
    await add('classSessions', sessionId, { offeringId: demo.offeringId, startsAt, endsAt,
      room: 'Lab 2', topic: 'Lists and arrays' });
  }

  const moduleSeed = new URL('../modules/academic/seed.js', import.meta.url);
  if (existsSync(moduleSeed)) {
    const { seedAcademic } = await import(moduleSeed.href);
    await seedAcademic(db, metadata);
  }
}
