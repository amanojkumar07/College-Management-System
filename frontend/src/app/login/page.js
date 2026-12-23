'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { studentService } from '@/services/studentService';
import { TOKEN_KEY, USER_KEY } from '@/lib/studentApi';

const HOME = { STUDENT: '/student/dashboard', FACULTY: '/faculty/dashboard', ADMIN: '/admin/dashboard' };

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const { accessToken, user } = await studentService.login(form.email.trim(), form.password);
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      router.replace(HOME[user.role] || '/');
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  }

  const field = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200';
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold text-slate-900">Sign in</h1>
        {error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <label className="block text-sm font-medium text-slate-700">Email
          <input type="email" required autoComplete="username" className={field} value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label className="block text-sm font-medium text-slate-700">Password
          <input type="password" required autoComplete="current-password" className={field} value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button disabled={busy} className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
