import Link from 'next/link';
import {
  ArrowRight,
  BookOpenCheck,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <GraduationCap className="h-6 w-6" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            TEAM-71851 • CM-PROJ-020
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            College Management System
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
            Select a portal below to preview and manage academic operations.
            Role-based authentication will be connected during backend integration.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <Link
            href="/admin/dashboard"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:border-indigo-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                Admin Interface
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Manage departments, courses, student enrollment, faculty directory,
                conflict-checked timetables, and campus announcements.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-indigo-600 transition-all group-hover:gap-3">
              <span>Open Admin Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>

          <Link
            href="/faculty/dashboard"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition-all hover:border-emerald-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <BookOpenCheck className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                Faculty Interface
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                View assigned courses, personal teaching timetable, record session
                attendance, manage draft/published grades, and read updates.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-emerald-600 transition-all group-hover:gap-3">
              <span>Open Faculty Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </div>
          </Link>
        </div>
      </div>

      <footer className="mt-12 text-center text-xs text-slate-400">
        CampusCore Academic Platform • Admin &amp; Faculty Frontend (Manoj)
      </footer>
    </div>
  );
}
