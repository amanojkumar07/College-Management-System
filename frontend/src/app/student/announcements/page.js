'use client';
import { useCallback, useState } from 'react';
import { useAsync } from '@/hooks/useAsync';
import { studentService } from '@/services/studentService';
import { Async, PageTitle, fmtDate } from '@/components/student/ui';

export default function StudentAnnouncements() {
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const load = useCallback(() => studentService.getAnnouncements(q), [q]);
  const state = useAsync(load);
  return (
    <>
      <PageTitle title="Announcements" />
      <form onSubmit={(e) => { e.preventDefault(); setQ(input.trim()); }} className="mb-4 flex gap-2" role="search">
        <label className="sr-only" htmlFor="ann-search">Search announcements</label>
        <input id="ann-search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search announcements"
          className="w-full max-w-sm rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200" />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">Search</button>
      </form>
      <Async state={state} isEmpty={(d) => d.length === 0}
        empty={{ title: q ? 'No matches' : 'No announcements yet', description: q ? 'Try a different word.' : 'New announcements from the college appear here.' }}>
        {(list) => (
          <ul className="space-y-3">
            {list.map((a) => (
              <li key={a._id} className="rounded-xl border border-slate-200 bg-white p-4">
                <button className="w-full text-left" aria-expanded={open === a._id} onClick={() => setOpen(open === a._id ? null : a._id)}>
                  <p className="font-semibold text-slate-900">{a.title}</p>
                  <p className="text-sm text-slate-600">{fmtDate(a.createdAt)}</p>
                </button>
                {open === a._id && <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{a.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </Async>
    </>
  );
}
