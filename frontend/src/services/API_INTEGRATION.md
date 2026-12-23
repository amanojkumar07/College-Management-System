# API Integration Guide (Admin & Faculty Frontend)

Prepared by: **Manoj** (Admin & Faculty Frontend)  
Integration Owner: **Jayant**  
Backend Owners: **Heramb** (Departments, Courses, Students, Timetable) & **Tanishka** (Attendance, Marks & Grades, Announcements)

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api
NEXT_PUBLIC_USE_MOCK_DATA=false
```

- When `NEXT_PUBLIC_USE_MOCK_DATA` is `true` (default), `adminService` and `facultyService` return fictional sample data from `src/data/mockData.ts`.
- When `NEXT_PUBLIC_USE_MOCK_DATA` is `false`, requests go through `apiClient` (`src/lib/api-client.ts`) with automatic `Authorization: Bearer <token>` header injection from `localStorage.getItem('cms_auth_token')`.
