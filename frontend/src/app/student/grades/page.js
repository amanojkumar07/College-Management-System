'use client';
import { useAsync } from '@/hooks/useAsync';
import { studentService } from '@/services/studentService';
import { Async, PageTitle, fmtDate, courseName } from '@/components/student/ui';

const load = () => studentService.getGrades();

export default function StudentGrades() {
  const state = useAsync(load);
  return (
    <>
      <PageTitle title="Grades" subtitle="Only grades your faculty have published are shown." />
      <Async state={state} isEmpty={(d) => d.length === 0}
        empty={{ title: 'No grades published yet', description: 'Grades show up here as soon as your faculty publish them.' }}>
        {(grades) => (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>{['Course', 'Marks', 'Percent', 'Grade', 'Feedback', 'Published'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {grades.map((g) => (
                  <tr key={g._id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{courseName(g)}</td>
                    <td className="px-4 py-3">{g.marks}/{g.maxMarks}</td>
                    <td className="px-4 py-3">{Math.round((g.marks / g.maxMarks) * 100)}%</td>
                    <td className="px-4 py-3">{g.letter || '–'}</td>
                    <td className="px-4 py-3 text-slate-600">{g.feedback || '–'}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(g.publishedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Async>
    </>
  );
}
