'use client';
import { useAsync } from '@/hooks/useAsync';
import { studentService } from '@/services/studentService';
import { Async, Section, PageTitle } from '@/components/student/ui';

const load = () => studentService.getProfile();

export default function StudentProfile() {
  const state = useAsync(load);
  return (
    <>
      <PageTitle title="My profile" subtitle="Your details as recorded by the college." />
      <Async state={state}>
        {(p) => {
          const rows = [
            ['Name', p.name],
            ['Student number', p.studentNumber || '–'],
            ['Email', p.email],
            ['Department', p.department ? `${p.department.name} (${p.department.code})` : '–'],
          ];
          return (
            <Section title="Account">
              <dl className="divide-y divide-slate-100 text-sm">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-3 gap-4 py-3">
                    <dt className="text-slate-600">{k}</dt>
                    <dd className="col-span-2 font-medium text-slate-900">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-slate-500">To change these details, contact your college administrator.</p>
            </Section>
          );
        }}
      </Async>
    </>
  );
}
