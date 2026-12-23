# Academic module test results

Verified in the combined Express backend with a real MongoDB 7.0.37 database and Node.js 24. npm run test:academic exercises four scenarios.

- A scheduled attendance record requires an enrollment and assigned faculty. Concurrent and retried requests produce one record.
- Only assigned faculty can update and publish grades. Drafts stay hidden from the student, and publication can be retried without duplicating history.
- Announcements respect audience restrictions, and the dashboard returns only the signed-in student’s private academic records.
- A fresh offering and enrollment proceed through scheduling, attendance, draft marks, publication, and a student dashboard check.

All four scenarios passed in the combined test run. Copy this module into Heramb’s project and run npm run test:academic there.
