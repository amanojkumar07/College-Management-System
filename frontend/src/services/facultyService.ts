import { apiClient, USE_MOCK_DATA } from '@/lib/api-client';
import {
  CURRENT_FACULTY_ID,
  MOCK_ANNOUNCEMENTS,
  MOCK_ATTENDANCE_RECORDS,
  MOCK_COURSES,
  MOCK_FACULTY,
  MOCK_GRADES,
  MOCK_STUDENTS,
  MOCK_TIMETABLE,
} from '@/data/mockData';
import type {
  Announcement,
  AttendanceRecord,
  Course,
  FacultyMember,
  Student,
  StudentGrade,
  TimetableSession,
} from '@/types';

const delay = (ms = 200) => new Promise((res) => setTimeout(res, ms));

export const facultyService = {
  async getProfile(facultyId = CURRENT_FACULTY_ID): Promise<FacultyMember> {
    if (USE_MOCK_DATA) {
      await delay();
      return MOCK_FACULTY.find((f) => f.id === facultyId) || MOCK_FACULTY[0];
    }
    const { data } = await apiClient.get<FacultyMember>(`/faculty/${facultyId}/profile`);
    return data;
  },

  async updateProfile(
    payload: Pick<FacultyMember, 'name' | 'phone' | 'officeRoom' | 'qualification' | 'avatarUrl'>,
    facultyId = CURRENT_FACULTY_ID
  ): Promise<FacultyMember> {
    if (USE_MOCK_DATA) {
      await delay();
      const base = MOCK_FACULTY.find((f) => f.id === facultyId) || MOCK_FACULTY[0];
      return { ...base, ...payload };
    }
    const { data } = await apiClient.put<FacultyMember>(
      `/faculty/${facultyId}/profile`,
      payload
    );
    return data;
  },

  async getAssignedCourses(facultyId = CURRENT_FACULTY_ID): Promise<Course[]> {
    if (USE_MOCK_DATA) {
      await delay();
      const faculty = MOCK_FACULTY.find((f) => f.id === facultyId);
      const ids = faculty?.assignedCourseIds ?? [];
      return MOCK_COURSES.filter((c) => ids.includes(c.id));
    }
    const { data } = await apiClient.get<Course[]>(`/faculty/${facultyId}/courses`);
    return data;
  },

  async getMyTimetable(facultyId = CURRENT_FACULTY_ID): Promise<TimetableSession[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return MOCK_TIMETABLE.filter((t) => t.facultyId === facultyId);
    }
    const { data } = await apiClient.get<TimetableSession[]>(
      `/faculty/${facultyId}/timetable`
    );
    return data;
  },

  async getEnrolledStudentsForCourse(courseId: string): Promise<Student[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return MOCK_STUDENTS.filter((s) => s.courseId === courseId);
    }
    const { data } = await apiClient.get<Student[]>(
      `/faculty/courses/${courseId}/students`
    );
    return data;
  },

  async getAttendanceRecords(facultyId = CURRENT_FACULTY_ID): Promise<AttendanceRecord[]> {
    if (USE_MOCK_DATA) {
      await delay();
      const faculty = MOCK_FACULTY.find((f) => f.id === facultyId);
      const ids = faculty?.assignedCourseIds ?? [];
      return MOCK_ATTENDANCE_RECORDS.filter((r) => ids.includes(r.courseId));
    }
    const { data } = await apiClient.get<AttendanceRecord[]>(
      `/faculty/${facultyId}/attendance`
    );
    return data;
  },

  async submitAttendance(
    payload: Omit<AttendanceRecord, 'id'>
  ): Promise<AttendanceRecord> {
    if (USE_MOCK_DATA) {
      await delay();
      return { ...payload, id: `ATT-${String(Date.now()).slice(-4)}` };
    }
    const { data } = await apiClient.post<AttendanceRecord>(
      '/faculty/attendance',
      payload
    );
    return data;
  },

  async getGrades(facultyId = CURRENT_FACULTY_ID): Promise<StudentGrade[]> {
    if (USE_MOCK_DATA) {
      await delay();
      const faculty = MOCK_FACULTY.find((f) => f.id === facultyId);
      const ids = faculty?.assignedCourseIds ?? [];
      return MOCK_GRADES.filter((g) => ids.includes(g.courseId));
    }
    const { data } = await apiClient.get<StudentGrade[]>(`/faculty/${facultyId}/grades`);
    return data;
  },

  async saveGradesDraft(grades: StudentGrade[]): Promise<StudentGrade[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return grades.map((g) => ({ ...g, publishStatus: 'Draft' }));
    }
    const { data } = await apiClient.post<StudentGrade[]>(
      '/faculty/grades/draft',
      { grades }
    );
    return data;
  },

  async publishGrades(grades: StudentGrade[]): Promise<StudentGrade[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return grades.map((g) => ({ ...g, publishStatus: 'Published' }));
    }
    const { data } = await apiClient.post<StudentGrade[]>(
      '/faculty/grades/publish',
      { grades }
    );
    return data;
  },

  async getAnnouncements(): Promise<Announcement[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return MOCK_ANNOUNCEMENTS.filter((a) => a.status === 'Published');
    }
    const { data } = await apiClient.get<Announcement[]>('/faculty/announcements');
    return data;
  },
};
