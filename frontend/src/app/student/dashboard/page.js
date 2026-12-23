'use client';
import { useAsync } from '@/hooks/useAsync';
import { studentService } from '@/services/studentService';
import { Async, Section, PageTitle, StatusPill, fmtDateTime, fmtDate, courseName } from '@/components/student/ui';

const load = () => studentService.getDashboard();

export default function StudentDashboard() {
  const state = useAsync(load);
  return (
    <>
      <PageTitle title="Dashboard" subtitle="Your courses, classes, attendance and results at a glance." />
      <Async state={state}>
        {(d) => {
          const label = Object.fromEntries(d.offerings.map((o) => [o._id, o.course]));
          const stats = [['Enrolled courses', d.offeringCount], ['Upcoming classes', d.upcomingSessions.length],
            ['Published grades', d.publishedGrades.length], ['Announcements', d.announcements.length]];
          return (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {stats.map(([name, n]) => (
                  <div key={name} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-2xl font-bold text-slate-900">{n}</p>
                    <p className="text-sm text-slate-600">{name}</p>
                  </div>
                ))}
              </div>
              <div className="grid gap-5 lg:grid-cols-2">
                <Section title="Upcoming classes">
                  {d.upcomingSessions.length === 0 ? <p className="text-sm text-slate-500">No classes scheduled.</p> : (
                    <ul className="divide-y divide-slate-100">
                      {d.upcomingSessions.slice(0, 5).map((s) => (
                        <li key={s._id} className="py-2 text-sm">
                          <p className="font-medium text-slate-900">{courseName(label[s.offeringId])}</p>
                          <p className="text-slate-600">{fmtDateTime(s.startsAt)} · {s.room}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
                <Section title="Recent attendance">
                  {d.recentAttendance.length === 0 ? <p className="text-sm text-slate-500">Nothing recorded yet.</p> : (
                    <ul className="divide-y divide-slate-100">
                      {d.recentAttendance.slice(0, 5).map((a) => (
                        <li key={a._id} className="flex items-center justify-between py-2 text-sm">
                          <span>{courseName(label[a.offeringId])} <span className="text-slate-500">· {fmtDate(a.session?.startsAt || a.updatedAt)}</span></span>
                          <StatusPill status={a.status} />
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
                <Section title="Latest grades">
                  {d.publishedGrades.length === 0 ? <p className="text-sm text-slate-500">No grades published yet.</p> : (
                    <ul className="divide-y divide-slate-100">
                      {d.publishedGrades.slice(0, 5).map((g) => (
                        <li key={g._id} className="flex justify-between py-2 text-sm">
                          <span>{courseName(label[g.offeringId])}</span>
                          <span className="font-medium">{g.marks}/{g.maxMarks}{g.letter ? ` (${g.letter})` : ''}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
                <Section title="Announcements">
                  {d.announcements.length === 0 ? <p className="text-sm text-slate-500">No announcements.</p> : (
                    <ul className="divide-y divide-slate-100">
                      {d.announcements.slice(0, 4).map((a) => (
                        <li key={a._id} className="py-2 text-sm">
                          <p className="font-medium text-slate-900">{a.title}</p>
                          <p className="text-slate-600">{fmtDate(a.createdAt)}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </Section>
              </div>
            </div>
          );
        }}
      </Async>
    </>
  );
}
