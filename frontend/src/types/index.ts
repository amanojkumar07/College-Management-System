export type EntityStatus = 'Active' | 'Inactive';
export type FacultyStatus = 'Active' | 'On Leave' | 'Inactive';
export type EnrollmentStatus = 'Active' | 'Pending' | 'Graduated' | 'Suspended';
export type DayOfWeek = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
export type AnnouncementCategory = 'General' | 'Academic' | 'Examination' | 'Events' | 'Important';
export type AnnouncementPriority = 'Low' | 'Medium' | 'High' | 'Urgent';
export type PublishStatus = 'Draft' | 'Published';
export type AttendanceStatus = 'Present' | 'Absent';

export interface Department {
  id: string;
  name: string;
  code: string;
  hod: string;
  description: string;
  status: EntityStatus;
  facultyCount?: number;
  studentCount?: number;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  departmentId: string;
  departmentName: string;
  semester: number;
  credits: number;
  description: string;
  status: EntityStatus;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  departmentName: string;
  courseId: string;
  courseName: string;
  semester: number;
  admissionDate: string;
  enrollmentStatus: EnrollmentStatus;
}

export interface FacultyMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  assignedCourseIds: string[];
  assignedCourses: string[];
  status: FacultyStatus;
  joiningDate: string;
  qualification: string;
  officeRoom: string;
  avatarUrl?: string;
}

export interface TimetableSession {
  id: string;
  departmentId: string;
  departmentName: string;
  courseId: string;
  courseName: string;
  subject: string;
  facultyId: string;
  facultyName: string;
  classroom: string;
  day: DayOfWeek;
  startTime: string;
  endTime: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  priority: AnnouncementPriority;
  status: PublishStatus;
  date: string;
  author: string;
  authorRole: 'Admin' | 'Faculty';
}

export interface StudentAttendanceEntry {
  studentId: string;
  studentName: string;
  status: AttendanceStatus;
}

export interface AttendanceRecord {
  id: string;
  courseId: string;
  courseName: string;
  subject: string;
  sessionId: string;
  sessionLabel: string;
  date: string;
  records: StudentAttendanceEntry[];
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  percentage: number;
  submittedBy: string;
}

export interface StudentGrade {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  subject: string;
  semester: number;
  internalMarks: number;
  externalMarks: number;
  totalMarks: number;
  grade: string;
  resultStatus: 'Pass' | 'Fail';
  publishStatus: PublishStatus;
}

export interface ActivityLog {
  id: string;
  action: string;
  module: string;
  timestamp: string;
  actor: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'warning' | 'success';
}
