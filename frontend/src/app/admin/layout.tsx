'use client';

import React from 'react';
import {
  LayoutDashboard,
  Building2,
  BookOpen,
  Users,
  UserPlus,
  UserCheck,
  CalendarDays,
  Megaphone,
  Settings,
} from 'lucide-react';
import { AppShell, type NavItem } from '@/components/common/AppShell';

const ADMIN_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin/dashboard',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Departments',
    href: '/admin/departments',
    icon: <Building2 className="h-4 w-4" />,
  },
  {
    label: 'Courses',
    href: '/admin/courses',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    label: 'Students',
    href: '/admin/students',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'Enrollment',
    href: '/admin/enrollment',
    icon: <UserPlus className="h-4 w-4" />,
  },
  {
    label: 'Faculty',
    href: '/admin/faculty',
    icon: <UserCheck className="h-4 w-4" />,
  },
  {
    label: 'Timetable',
    href: '/admin/timetable',
    icon: <CalendarDays className="h-4 w-4" />,
  },
  {
    label: 'Announcements',
    href: '/admin/announcements',
    icon: <Megaphone className="h-4 w-4" />,
  },
  {
    label: 'Settings',
    href: '/admin/settings',
    icon: <Settings className="h-4 w-4" />,
  },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      role="Admin"
      userName="Manoj Kumar"
      userSubtitle="System Administrator"
      navItems={ADMIN_NAV_ITEMS}
    >
      {children}
    </AppShell>
  );
}
