'use client';
import { useCallback, useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { studentService } from '@/services/studentService';
import { Async, PageTitle, fmtDateTime, courseName } from '@/components/student/ui';

function weekRange(offset) {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7) + offset * 7); // Monday
  const end = new Date(start); end.setDate(end.getDate() + 7);
  return [start, end];
}

export default function StudentTimetable() {
  const [week, setWeek] = useState(0);
  const [start, end] = weekRange(week);
  const from = start.toISOString(); const to = end.toISOString();
  const load = useCallback(() => studentService.getTimetable(from, to), [from, to]);
  const state = useAsync(load);
  const btn = 'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm hover:bg-slate-50';
  return (
    <>
      <PageTitle title="Timetable" subtitle={`${start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${new Date(end - 1).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`} />
      <div className="mb-4 flex gap-2">
        <button className={btn} onClick={() => setWeek(week - 1)}>Previous week</button>
        <button className={btn} onClick={() => setWeek(0)}>This week</button>
        <button className={btn} onClick={() => setWeek(week + 1)}>Next week</button>
      </div>
      <Async state={state} isEmpty={(d) => d.sessions.length === 0}
        empty={{ title: 'No classes this week', description: 'Try another week, or check back after the timetable is published.' }}>
        {({ sessions, labels }) => (
          <ul className="space-y-3">
            {[...sessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map((s) => (
              <li key={s._id} className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="font-semibold text-slate-900">{courseName(labels[s.offeringId])}</p>
                <p className="text-sm text-slate-600">{fmtDateTime(s.startsAt)} – {new Date(s.endsAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-sm text-slate-600">{s.room}{s.topic ? ` · ${s.topic}` : ''}</p>
              </li>
            ))}
          </ul>
        )}
      </Async>
    </>
  );
}
