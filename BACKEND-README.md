# College Management Backend | CM-PROJ-020

Heramb’s source package contains the Node.js/Express API, MongoDB connection and indexes, authentication, departments, courses, faculty assignment, enrollment, and timetable. It can run independently for those features. Add Tanishka’s academic module for attendance, grades, announcements, and the student dashboard.

## GitHub and integration

1. Extract this ZIP into a folder and commit its **contents** to Heramb’s GitHub repository. Include hidden files such as .gitignore and .env.example.
2. Extract Tanishka’s ZIP in a separate folder and commit its **contents** to Tanishka’s GitHub repository.
3. In a checkout of Heramb’s repository, copy **only Tanishka’s modules folder** to the project root. Keep it beside src/ and package.json. Commit that directory on an integration branch or in the team’s combined repository.
4. Run the setup below in that checkout. GET /health should report both the core and academic modules. To require the combined backend at startup, set REQUIRE_ACADEMIC_MODULE=1.

## Local setup

- Install Node.js 24 and start a local MongoDB 7.0+ instance or use a MongoDB Atlas development database.
- Copy .env.example to .env. Set MONGODB_URI, MONGODB_DB, CORS_ORIGINS, and a 12–128 character DEMO_PASSWORD. The seed script requires a database name ending in _demo. Use port 4000 for the API and http://localhost:3000 for Next.js unless your team chose other ports.
- Run npm ci, npm run seed, then npm start. Use npm run dev for automatic server restarts.

    npm ci
    npm run seed
    npm start

Open http://localhost:4000/health for the status and installed module names. See [API.md](API.md) for requests and responses and [DATABASE.md](DATABASE.md) for the data model.

### Demo accounts

All listed accounts use your DEMO_PASSWORD when they are first seeded. They use fictional data and reserved example addresses. Re-seeding preserves existing accounts, passwords, and demo records.

| Email | Role |
| --- | --- |
| admin@college.example | Admin |
| faculty@college.example | Faculty assigned to the demo offering |
| faculty2@college.example | Faculty without access to the demo offering |
| student@college.example | Student enrolled in the demo offering |
| student2@college.example | Student who can be enrolled during the walkthrough |

The seed creates the IT department, Data Structures course, an assigned faculty member, the first student’s enrollment, and two class sessions. With the academic module, it also creates a welcome announcement. Faculty can add attendance and a draft grade during the demo.

### Walkthrough for the frontend team

1. Sign in as the admin. Open the course catalog, choose a faculty member, and create a semester offering. Enroll a student and schedule a session. Use GET /api/offerings/:id/roster for the enrollment list.
2. Sign in as the faculty member assigned to the offering. Record the student’s attendance and save a draft grade.
3. Sign in as the student. The dashboard should show the student’s attendance with no draft grade.
4. Publish the grade as the assigned faculty member. Refresh the student dashboard to confirm it appears. The second faculty account can verify restricted access.

### Automated verification

Run npm test. The tests start an isolated, real MongoDB instance and run HTTP requests against Express. The first run may download the MongoDB 7.0.37 binary. MONGOMS_VERSION or MONGOMS_SYSTEM_BINARY can be set for a compatible binary on your platform. npm run test:core runs the core suite. npm run test:academic runs the academic suite once the module is in place.

## Deploy the combined API

1. Use the combined checkout with both modules and install using npm ci --omit=dev. Point MONGODB_URI at your hosted MongoDB database. Give the API user access to its database, including permission to create indexes on startup. Use a separate database for the fictional demonstration deployment.
2. Set MONGODB_DB, the host’s PORT, and CORS_ORIGINS to the deployed Next.js origin. Separate multiple exact origins with commas and omit trailing slashes. Set REQUIRE_ACADEMIC_MODULE=1. Set TRUST_PROXY_HOPS only if the API host specifies a fixed trusted proxy hop count.
3. Use npm start on a host that runs a persistent Node.js service. For a container host the included Dockerfile builds with docker build -t college-management-api . and runs with docker run --rm --env-file .env -p 4000:4000 college-management-api when PORT is 4000.
4. For a fictional demo, run npm run seed with the deployment environment and a _demo database. Keep the database URI and DEMO_PASSWORD in the host’s environment settings. Configure Next.js with the HTTPS API URL. Use GET /health as the API health check and confirm it reports both modules.

The API implements the core internship scope. Conflict detection for overlapping timetable slots, attendance alerts, and semester exports are stretch features. This package is the backend source and deployment configuration. The Next.js frontend, public URL, and browser screenshots belong to the team’s combined app.
