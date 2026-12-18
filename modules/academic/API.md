# Academic API reference

These endpoints use the core /api prefix, Bearer authentication and JSON response format. Lists accept page and limit. Student endpoints derive the student ID from the token.

| Method and path | Access | Request or behavior |
| --- | --- | --- |
| GET /api/sessions/:id/attendance | Admin, assigned faculty, enrolled student | Optional status filter. Students receive only their own row. |
| PUT /api/sessions/:id/attendance/:studentId | Assigned faculty | status is PRESENT, ABSENT or LATE. Creates or updates the one record for the student and session. |
| GET /api/students/me/attendance | Student | Caller’s records. Optional offeringId and status filters. |
| GET /api/offerings/:id/grades | Assigned faculty | Optional status (DRAFT or PUBLISHED) and studentId filters. |
| PUT /api/offerings/:id/grades/:studentId | Assigned faculty | marks and maxMarks are required numbers. Optional letter (up to 4 characters) and feedback (up to 1000 characters). Saves or replaces a draft; a published grade returns 409. |
| PUT /api/offerings/:id/grades/:studentId/publication | Assigned faculty | Publish the saved draft. Send an empty body or {}. A retry returns the published grade without adding a second history event. |
| GET /api/students/me/grades | Student | Caller’s published grades. Optional offeringId filter. |
| GET /api/announcements | Signed in | Optional audience filter. q searches title and message. Results respect the caller’s audience. |
| GET /api/announcements/:id | Signed in | Detail within the caller’s audience. |
| POST /api/announcements | Admin | title, message and audience (ALL, STUDENT or FACULTY). Creates an immediately visible in-app announcement for that audience. |
| GET /api/students/me/dashboard | Student | Caller’s offeringCount, upcomingSessions, recentAttendance, publishedGrades, announcements, and offering/course labels for those academic entries. Four recent/upcoming lists contain at most ten records each. |

Attendance requires an existing scheduled session and enrollment in that session’s offering. A PUT with the same status can be retried without adding a duplicate. If a faculty member changes the status deliberately, the most recently applied update takes effect.

Grade marks must be at least zero and no higher than maxMarks, which must be positive. Both have an upper limit of 10000. The API keeps one final mark per enrollment; letter grades can be supplied by faculty. Grade publication is performed by the faculty member assigned to the offering, with no revision action after publication in this version. Student responses exclude draft grades and grade audit history.

### Example bodies

Attendance

    {"status":"PRESENT"}

Draft final grade

    {"marks":82,"maxMarks":100,"letter":"A","feedback":"Good practical work."}

Announcement

    {"title":"Lab session","message":"Bring your lab notebook.","audience":"STUDENT"}
