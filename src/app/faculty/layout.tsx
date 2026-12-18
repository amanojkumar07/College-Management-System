'use client';

import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  CalendarClock,
  ClipboardCheck,
  Award,
  Megaphone,
  UserCircle,
} from 'lucide-react';
import { AppShell, type NavItem } from '@/components/common/AppShell';

const FACULTY_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/faculty/dashboard',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'My Courses',
    href: '/faculty/courses',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    label: 'My Timetable',
    href: '/faculty/timetable',
    icon: <CalendarClock className="h-4 w-4" />,
  },
  {
    label: 'Attendance',
    href: '/faculty/attendance',
    icon: <ClipboardCheck className="h-4 w-4" />,
  },
  {
    label: 'Marks & Grades',
    href: '/faculty/grades',
    icon: <Award className="h-4 w-4" />,
  },
  {
    label: 'Announcements',
    href: '/faculty/announcements',
    icon: <Megaphone className="h-4 w-4" />,
  },
  {
    label: 'My Profile',
    href: '/faculty/profile',
    icon: <UserCircle className="h-4 w-4" />,
  },
];

export default function FacultyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      role="Faculty"
      userName="Dr. Ananya Sharma"
      userSubtitle="Associate Professor • CSE"
      navItems={FACULTY_NAV_ITEMS}
    >
      {children}
    </AppShell>
  );
}
