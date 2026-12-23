import { apiClient, USE_MOCK_DATA } from '@/lib/api-client';
import {
  MOCK_ANNOUNCEMENTS,
  MOCK_COURSES,
  MOCK_DEPARTMENTS,
  MOCK_FACULTY,
  MOCK_STUDENTS,
  MOCK_TIMETABLE,
} from '@/data/mockData';
import type {
  Announcement,
  Course,
  Department,
  FacultyMember,
  Student,
  TimetableSession,
} from '@/types';

const delay = (ms = 200) => new Promise((res) => setTimeout(res, ms));

export const adminService = {
  async getDepartments(): Promise<Department[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return [...MOCK_DEPARTMENTS];
    }
    const { data } = await apiClient.get<Department[]>('/admin/departments');
    return data;
  },

  async createDepartment(payload: Omit<Department, 'id'>): Promise<Department> {
    if (USE_MOCK_DATA) {
      await delay();
      return { ...payload, id: `DEPT-${String(Date.now()).slice(-4)}` };
    }
    const { data } = await apiClient.post<Department>('/admin/departments', payload);
    return data;
  },

  async updateDepartment(id: string, payload: Partial<Department>): Promise<Department> {
    if (USE_MOCK_DATA) {
      await delay();
      return { id, ...payload } as Department;
    }
    const { data } = await apiClient.put<Department>(`/admin/departments/${id}`, payload);
    return data;
  },

  async deleteDepartment(id: string): Promise<void> {
    if (USE_MOCK_DATA) {
      await delay();
      return;
    }
    await apiClient.delete(`/admin/departments/${id}`);
  },

  async getCourses(): Promise<Course[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return [...MOCK_COURSES];
    }
    const { data } = await apiClient.get<Course[]>('/admin/courses');
    return data;
  },

  async createCourse(payload: Omit<Course, 'id'>): Promise<Course> {
    if (USE_MOCK_DATA) {
      await delay();
      return { ...payload, id: `CRS-${String(Date.now()).slice(-4)}` };
    }
    const { data } = await apiClient.post<Course>('/admin/courses', payload);
    return data;
  },

  async updateCourse(id: string, payload: Partial<Course>): Promise<Course> {
    if (USE_MOCK_DATA) {
      await delay();
      return { id, ...payload } as Course;
    }
    const { data } = await apiClient.put<Course>(`/admin/courses/${id}`, payload);
    return data;
  },

  async deleteCourse(id: string): Promise<void> {
    if (USE_MOCK_DATA) {
      await delay();
      return;
    }
    await apiClient.delete(`/admin/courses/${id}`);
  },

  async getStudents(): Promise<Student[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return [...MOCK_STUDENTS];
    }
    const { data } = await apiClient.get<Student[]>('/admin/students');
    return data;
  },

  async createStudent(payload: Omit<Student, 'id'>): Promise<Student> {
    if (USE_MOCK_DATA) {
      await delay();
      return { ...payload, id: `STU-2026-${String(Date.now()).slice(-3)}` };
    }
    const { data } = await apiClient.post<Student>('/admin/students', payload);
    return data;
  },

  async updateStudent(id: string, payload: Partial<Student>): Promise<Student> {
    if (USE_MOCK_DATA) {
      await delay();
      return { id, ...payload } as Student;
    }
    const { data } = await apiClient.put<Student>(`/admin/students/${id}`, payload);
    return data;
  },

  async getFaculty(): Promise<FacultyMember[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return [...MOCK_FACULTY];
    }
    const { data } = await apiClient.get<FacultyMember[]>('/admin/faculty');
    return data;
  },

  async getTimetable(): Promise<TimetableSession[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return [...MOCK_TIMETABLE];
    }
    const { data } = await apiClient.get<TimetableSession[]>('/admin/timetable');
    return data;
  },

  async createTimetableSession(
    payload: Omit<TimetableSession, 'id'>
  ): Promise<TimetableSession> {
    if (USE_MOCK_DATA) {
      await delay();
      return { ...payload, id: `TT-${String(Date.now()).slice(-4)}` };
    }
    const { data } = await apiClient.post<TimetableSession>('/admin/timetable', payload);
    return data;
  },

  async updateTimetableSession(
    id: string,
    payload: Partial<TimetableSession>
  ): Promise<TimetableSession> {
    if (USE_MOCK_DATA) {
      await delay();
      return { id, ...payload } as TimetableSession;
    }
    const { data } = await apiClient.put<TimetableSession>(
      `/admin/timetable/${id}`,
      payload
    );
    return data;
  },

  async deleteTimetableSession(id: string): Promise<void> {
    if (USE_MOCK_DATA) {
      await delay();
      return;
    }
    await apiClient.delete(`/admin/timetable/${id}`);
  },

  async getAnnouncements(): Promise<Announcement[]> {
    if (USE_MOCK_DATA) {
      await delay();
      return [...MOCK_ANNOUNCEMENTS];
    }
    const { data } = await apiClient.get<Announcement[]>('/admin/announcements');
    return data;
  },

  async createAnnouncement(payload: Omit<Announcement, 'id'>): Promise<Announcement> {
    if (USE_MOCK_DATA) {
      await delay();
      return { ...payload, id: `ANN-${String(Date.now()).slice(-4)}` };
    }
    const { data } = await apiClient.post<Announcement>('/admin/announcements', payload);
    return data;
  },

  async updateAnnouncement(
    id: string,
    payload: Partial<Announcement>
  ): Promise<Announcement> {
    if (USE_MOCK_DATA) {
      await delay();
      return { id, ...payload } as Announcement;
    }
    const { data } = await apiClient.put<Announcement>(
      `/admin/announcements/${id}`,
      payload
    );
    return data;
  },

  async deleteAnnouncement(id: string): Promise<void> {
    if (USE_MOCK_DATA) {
      await delay();
      return;
    }
    await apiClient.delete(`/admin/announcements/${id}`);
  },
};
