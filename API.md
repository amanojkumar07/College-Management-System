# Core API reference

Local base URL is http://localhost:4000. All application paths start with /api. GET /health is public and returns data.status and data.modules. The academic routes are documented in modules/academic/API.md after integration.

## Requests and responses

Send JSON with Content-Type: application/json. Use Authorization: Bearer ACCESS_TOKEN for protected endpoints. All record identifiers are 24-character MongoDB ObjectId strings. Response dates are ISO 8601 in UTC. For inputs, send timestamps with Z or an explicit offset, for example 2026-12-18T09:00:00+05:30.

Single-record responses use {"data":{...}}. Lists use {"data":[...],"pagination":{"page":1,"limit":25,"total":1}}. List endpoints default to page 1, limit 25 and accept page (1–10000) and limit (1–100). q is case-insensitive plain-text search on the fields listed below. Unknown body or query fields trigger validation.

Errors use {"error":{"code":"VALIDATION_ERROR","message":"Check the supplied fields.","details":[{"field":"room","message":"..."}]}}. Other error codes include UNAUTHENTICATED (401), INVALID_CREDENTIALS (401), FORBIDDEN (403), NOT_FOUND (404), CONFLICT (409), TOO_MANY_REQUESTS (429) and DATABASE_UNAVAILABLE (503). Validation is 400. Creation POSTs return 201, and logout returns 204.

A 409 for an enrollment POST means the offering/student pair already exists. After a lost response, retrieve it using GET /api/enrollments?offeringId=...&studentId=... before re-submitting. For a lost session response, query that offering’s timetable by the original date window. Academic PUTs are safe to retry with the same payload.

## Authentication

| Method and path | Access | Request or behavior |
| --- | --- | --- |
| POST /api/auth/login | Public | email and password. Returns data.accessToken, tokenType, expiresAt and user. |
| GET /api/auth/me | Signed in | Returns the caller’s profile. |
| POST /api/auth/logout | Signed in | Revokes the supplied access token. Returns 204. |

Tokens expire after TOKEN_TTL_HOURS. Keep tokens and user passwords out of logs and source control. The browser must use a configured frontend origin for direct requests. Authentication and ownership checks are applied by the API.

## Departments, courses, and users

| Method and path | Access | Request or behavior |
| --- | --- | --- |
| GET /api/departments | Signed in | q searches name and code. |
| GET /api/departments/:id | Signed in | Department detail. |
| POST /api/departments | Admin | code, name. |
| PATCH /api/departments/:id | Admin | name. |
| GET /api/courses | Signed in | departmentId filter. q searches title and code. |
| GET /api/courses/:id | Signed in | Course detail. |
| POST /api/courses | Admin | code, title, departmentId. |
| PATCH /api/courses/:id | Admin | title. |
| GET /api/users | Admin | role and departmentId filters. q searches name, email and studentNumber. |
| GET /api/users/:id | Admin | User profile. |
| POST /api/users | Admin | name, email, password, role, departmentId for student/faculty, and studentNumber for students. |

Valid roles are ADMIN, FACULTY and STUDENT. Password length for new users is 12–128 characters. Department, course and student codes use letters, numbers and hyphens and are normalized to uppercase. User emails are normalized to lowercase.

## Faculty assignment, enrollment, and timetable

| Method and path | Access | Request or behavior |
| --- | --- | --- |
| GET /api/offerings | Scoped by role | term, courseId, facultyId filters. |
| GET /api/offerings/:id | Scoped by role | Course offering and its assigned faculty ID. |
| POST /api/offerings | Admin | courseId, facultyId, term and section. Term format is YYYY-1 or YYYY-2. |
| GET /api/enrollments | Scoped by role | offeringId and studentId filters. |
| POST /api/enrollments | Admin | offeringId and studentId. |
| GET /api/offerings/:id/roster | Admin or assigned faculty | Paged enrollment list with student name and studentNumber. |
| GET /api/sessions | Scoped by role | offeringId, from (inclusive) and to (exclusive) filter session start times. q searches room and topic. |
| GET /api/sessions/:id | Scoped by role | Session detail. |
| POST /api/sessions | Admin | offeringId, startsAt, endsAt, room and optional topic. |

For scoped routes, admins have access to all records, faculty to their own offerings, and students to their enrollment and timetable. A schedule entry must end after it starts. The API supports multiple sections per course and semester.
