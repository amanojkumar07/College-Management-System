# MongoDB data model

Every record has an ObjectId primary key named _id. Relations use ObjectId values. API inputs validate identifiers and check that referenced records exist. The API creates the unique and lookup indexes during startup.

| Collection | Main fields | Constraints and ownership |
| --- | --- | --- |
| users | email, name, role, departmentId, studentNumber, passwordHash | Unique lowercase email and unique studentNumber when supplied. Admins create accounts. Password hashes stay private. |
| authTokens | digest, userId, createdAt, expiresAt | Unique hash of an opaque token. A TTL index removes expired tokens. Requests also check expiry directly. |
| departments | code, name | Unique code. Admin maintains the name. |
| courses | code, title, departmentId | Unique code. References department. Admin maintains title. |
| offerings | courseId, term, section, facultyId | Unique courseId + term + section. References one course and its assigned faculty account. |
| enrollments | offeringId, studentId | Unique offeringId + studentId. References a student and an offering. |
| classSessions | offeringId, startsAt, endsAt, room, topic | Unique offeringId + startsAt. References one offering. Dates stored as BSON Dates in UTC. |

Users and academic core records store createdAt, updatedAt, and createdBy. The app keeps offering, enrollment and session identities stable so academic records can continue referencing them. Authentication tokens use expiry and deletion as their lifecycle. Grade status history is documented in the academic module’s DATABASE.md.

## Relationship summary

A department has courses. A course can be offered in several terms or sections, each with an assigned faculty member. Students enroll in individual offerings. Each offering has scheduled sessions. Tanishka’s attendance references the scheduled session and enrollment. Her grade record references the offering and enrollment. Announcements are scoped by audience.
