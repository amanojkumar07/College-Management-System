import { studentGradeFields } from './grades.js';

export async function studentDashboard(db, student, announcementFilter) {
  const studentId = student._id;
  const enrollments = db.collection('enrollments');
  const offeringIds = await enrollments.distinct('offeringId', { studentId });
  const [upcomingSessions, recentAttendance, publishedGrades, announcements, offeringCount] = await Promise.all([
    db.collection('classSessions').find({ offeringId: { $in: offeringIds }, startsAt: { $gte: new Date() } })
      .sort({ startsAt: 1, _id: 1 }).limit(10).toArray(),
    db.collection('attendance').find({ studentId }).sort({ updatedAt: -1, _id: 1 }).limit(10).toArray(),
    db.collection('grades').find({ studentId, status: 'PUBLISHED' }, { projection: studentGradeFields })
      .sort({ publishedAt: -1, _id: 1 }).limit(10).toArray(),
    db.collection('announcements').find(announcementFilter).sort({ createdAt: -1, _id: 1 }).limit(10).toArray(),
    enrollments.countDocuments({ studentId }),
  ]);
  const displayedIds = [...new Map(
    [...upcomingSessions, ...recentAttendance, ...publishedGrades]
      .map(({ offeringId }) => [String(offeringId), offeringId]),
  ).values()];
  const offerings = await db.collection('offerings').find({ _id: { $in: displayedIds } }).toArray();
  const courses = await db.collection('courses').find(
    { _id: { $in: offerings.map(({ courseId }) => courseId) } }, { projection: { code: 1, title: 1 } },
  ).toArray();
  const courseById = new Map(courses.map((course) => [String(course._id), course]));
  return {
    offeringCount, upcomingSessions, recentAttendance, publishedGrades, announcements,
    offerings: offerings.map(({ _id, courseId, term, section }) => ({
      _id, term, section, course: courseById.get(String(courseId)),
    })),
  };
}
