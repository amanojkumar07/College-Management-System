'use client';
import { useAsync } from '@/hooks/useAsync';
import { studentService } from '@/services/studentService';
import { Async, Section, PageTitle, StatusPill, fmtDateTime, courseName } from '@/components/student/ui';

const load = () => studentService.getAttendance();
const LOW = 75; // attendance alert threshold (%)

export default function StudentAttendance() {
  const state = useAsync(load);
  return (
    <>
      <PageTitle title="Attendance" subtitle="Present and late both count as attended." />
      <Async state={state} isEmpty={(d) => d.summary.length === 0}
        empty={{ title: 'No courses yet', description: 'Attendance appears here once you are enrolled in a course.' }}>
        {({ summary, records }) => {
          const label = Object.fromEntries(summary.map((s) => [s.offeringId, s]));
          return (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                {summary.map((s) => {
                  const low = s.percent !== null && s.percent < LOW;
                  return (
                    <div key={s.offeringId} className={`rounded-xl border bg-white p-4 ${low ? 'border-rose-300' : 'border-slate-200'}`}>
                      <p className="font-semibold text-slate-900">{courseName(s)}</p>
                      <p className="mt-2 text-3xl font-bold text-slate-900">{s.percent === null ? 'No classes yet' : `${s.percent}%`}</p>
                      {s.percent !== null && (
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={s.percent} aria-valuemin={0} aria-valuemax={100}>
                          <div className={`h-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${s.percent}%` }} />
                        </div>
                      )}
                      <p className="mt-2 text-sm text-slate-600">{s.present} present · {s.late} late · {s.absent} absent of {s.total} {s.total === 1 ? 'class' : 'classes'} held</p>
                      {low && <p className="mt-1 text-sm font-medium text-rose-700">Below {LOW}%. Speak to your faculty if this looks wrong.</p>}
                    </div>
                  );
                })}
              </div>
              <Section title="Recent records">
                {records.length === 0 ? <p className="text-sm text-slate-500">No attendance recorded yet.</p> : (
                  <ul className="divide-y divide-slate-100">
                    {records.map((r) => (
                      <li key={r._id} className="flex items-center justify-between py-2 text-sm">
                        <span>{courseName(label[r.offeringId])} <span className="text-slate-500">· {fmtDateTime(r.session?.startsAt || r.updatedAt)}</span></span>
                        <StatusPill status={r.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>
          );
        }}
      </Async>
    </>
  );
}
