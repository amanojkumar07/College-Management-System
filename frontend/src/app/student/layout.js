'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LayoutDashboard, CalendarDays, UserCheck, GraduationCap, Megaphone } from 'lucide-react';
import { AppShell } from '@/components/common/AppShell';
import { USER_KEY } from '@/lib/studentApi';

const NAV = [
  { label: 'Dashboard', href: '/student/dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { label: 'Timetable', href: '/student/timetable', icon: <CalendarDays className="h-4 w-4" /> },
  { label: 'Attendance', href: '/student/attendance', icon: <UserCheck className="h-4 w-4" /> },
  { label: 'Grades', href: '/student/grades', icon: <GraduationCap className="h-4 w-4" /> },
  { label: 'Announcements', href: '/student/announcements', icon: <Megaphone className="h-4 w-4" /> },
];

export default function StudentLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  // UI-only guard. The API enforces access on the server.
  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem(USER_KEY) || 'null');
      if (u?.role === 'STUDENT') setUser(u); else router.replace('/login');
    } catch { router.replace('/login'); }
  }, [router]);

  if (!user) return null;
  return (
    <AppShell role="Student" userName={user.name} userSubtitle={user.studentNumber || 'Student'} navItems={NAV}>
      {children}
    </AppShell>
  );
}
