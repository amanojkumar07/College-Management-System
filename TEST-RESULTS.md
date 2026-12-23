# Backend test results

Verified with Node.js 24 and MongoDB 7.0.37 using the combined backend and real HTTP calls to Express. npm test reported 10 passes, zero failures and zero skips. This includes eight scenarios and their two parent test groups.

| Area | Verified behavior |
| --- | --- |
| Authentication | Sign-in, session expiry, sign-out, invalid credentials, unauthenticated access, and allowed frontend CORS origin. |
| Setup and enrollment | Admin creates department, course, faculty account, offering, and enrollment. Duplicate setup is rejected. Roster respects role access. |
| Timetable | Invalid dates and IDs are rejected. Valid times are saved in UTC. Results respect date and role filters. |
| Database recovery | Re-seeding preserves records. Disconnection returns 503 and reconnecting restores authenticated API access. |
| Attendance | Unknown sessions and missing enrollments are rejected. Only assigned faculty may write. Concurrent writes and a retry keep a single record. |
| Grades | Draft stays hidden from student lists and dashboard. Only assigned faculty may edit and publish. A publication retry adds no second history entry. |
| Announcements and dashboard | Audience restrictions and student-owned data are enforced. |
| Combined workflow | Create an offering, enroll a student, schedule a session, mark attendance, save a draft, publish, then verify on the student dashboard. |

Run npm run test:core to verify Heramb’s package on its own. Combine both packages and run npm test to reproduce all results.
