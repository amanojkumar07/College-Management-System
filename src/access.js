import { forbidden, get } from './http.js';

export async function getEnrollment(db, offeringId, studentId) {
  return get(db.collection('enrollments'), { offeringId, studentId }, 'Enrollment');
}

export async function getOffering(db, offeringId, user) {
  const offering = await get(db.collection('offerings'), { _id: offeringId }, 'Course offering');
  if (user.role === 'FACULTY' && !offering.facultyId.equals(user._id)) throw forbidden();
  if (user.role === 'STUDENT') {
    const enrollment = await db.collection('enrollments').findOne({ offeringId, studentId: user._id });
    if (!enrollment) throw forbidden();
  }
  return offering;
}

export async function accessibleOfferingIds(db, user) {
  if (user.role === 'FACULTY') {
    return db.collection('offerings').distinct('_id', { facultyId: user._id });
  }
  return db.collection('enrollments').distinct('offeringId', { studentId: user._id });
}

export async function getClassSession(db, sessionId, user) {
  const session = await get(db.collection('classSessions'), { _id: sessionId }, 'Class session');
  await getOffering(db, session.offeringId, user);
  return session;
}
