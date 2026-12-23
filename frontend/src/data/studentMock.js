// Fictional data in the same shape as the real API.
const now = Date.now();
const iso = (h) => new Date(now + h * 3600000).toISOString();
export const loginResult = {
  accessToken: 'mock-token', tokenType: 'Bearer', expiresAt: iso(8),
  user: { _id: 'd00000000000000000000004', name: 'Ishan Demo', email: 'student@college.example', role: 'STUDENT', studentNumber: 'DEMO-001' },
};
export const labels = {
  d30000000000000000000001: { code: 'IT201', title: 'Data Structures', term: '2026-2', section: 'A' },
  d30000000000000000000002: { code: 'IT202', title: 'Database Systems', term: '2026-2', section: 'A' },
};
const [o1, o2] = Object.keys(labels);
export const sessions = [
  { _id: 's1', offeringId: o1, startsAt: iso(24), endsAt: iso(25), room: 'Lab 2', topic: 'Lists and arrays' },
  { _id: 's2', offeringId: o2, startsAt: iso(48), endsAt: iso(49), room: 'Room 105', topic: 'Normalization' },
  { _id: 's3', offeringId: o1, startsAt: iso(72), endsAt: iso(73), room: 'Lab 2', topic: 'Stacks' },
];
export const attendance = {
  summary: [
    { offeringId: o1, ...labels[o1], total: 10, present: 7, late: 1, absent: 2, percent: 80 },
    { offeringId: o2, ...labels[o2], total: 8, present: 4, late: 0, absent: 4, percent: 50 },
  ],
  records: [
    { _id: 'a1', offeringId: o1, sessionId: 's0', status: 'PRESENT', updatedAt: iso(-24) },
    { _id: 'a2', offeringId: o2, sessionId: 's9', status: 'ABSENT', updatedAt: iso(-48) },
    { _id: 'a3', offeringId: o1, sessionId: 's8', status: 'LATE', updatedAt: iso(-72) },
  ],
};
export const grades = [
  { _id: 'g1', offeringId: o1, ...labels[o1], marks: 82, maxMarks: 100, letter: 'A', feedback: 'Good practical work.', publishedAt: iso(-12) },
];
export const announcements = [
  { _id: 'n1', title: 'Welcome to the new term', message: 'Classes begin on schedule. Check your timetable for room details.', audience: 'ALL', createdAt: iso(-72) },
  { _id: 'n2', title: 'Lab session', message: 'Bring your lab notebook to the next Data Structures lab.', audience: 'STUDENT', createdAt: iso(-10) },
];
export const dashboard = {
  offeringCount: 2, upcomingSessions: sessions, recentAttendance: attendance.records,
  publishedGrades: grades, announcements,
  offerings: Object.entries(labels).map(([_id, l]) => ({ _id, term: l.term, section: l.section, course: { code: l.code, title: l.title } })),
};
export const profile = {
  name: 'Ishan Demo', email: 'student@college.example', role: 'STUDENT', studentNumber: 'DEMO-001',
  department: { code: 'IT', name: 'Information Technology' },
};
