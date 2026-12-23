# Academic collections

Identifiers and references use ObjectId values. Timestamps use BSON Dates in UTC. Each document stores createdAt, createdBy and updatedAt.

| Collection | Main fields | Constraints and ownership |
| --- | --- | --- |
| attendance | sessionId, offeringId, enrollmentId, studentId, status, updatedBy | Unique sessionId + studentId. Only the offering’s assigned faculty may record or change attendance. |
| grades | offeringId, enrollmentId, studentId, marks, maxMarks, letter, feedback, status, statusHistory, publishedAt, publishedBy, updatedBy | Unique offeringId + studentId. Only assigned faculty may save a draft or publish. Publication atomically changes status and appends a history entry. Student queries filter by owner and PUBLISHED status. |
| announcements | title, message, audience | Admin creates it. Audience controls who can see the record. |
 
Attendance and grades reference enrollment records created by the core API. An attendance row also requires an existing session in the same offering. The student dashboard reads these collections and the core timetable, offerings, and courses.
