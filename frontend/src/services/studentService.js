import { api, USE_MOCK } from '@/lib/studentApi';
import * as M from '@/data/studentMock';

const mock = async (value) => {
  await new Promise((r) => setTimeout(r, 250));
  return value;
};

// offeringId -> { code, title, term, section } (offerings don't carry the course title)
async function offeringLabels() {
  if (USE_MOCK) return M.labels;
  const { data: offerings } = await api('/offerings', { params: { limit: 100 } });
  const courseIds = [...new Set(offerings.map((o) => o.courseId))];
  const courses = {};
  await Promise.all(courseIds.map(async (id) => { courses[id] = (await api(`/courses/${id}`)).data; }));
  return Object.fromEntries(offerings.map((o) => [o._id, {
    code: courses[o.courseId]?.code, title: courses[o.courseId]?.title, term: o.term, section: o.section,
  }]));
}

// sessionId -> session, so attendance shows when the class took place
async function sessionMap() {
  if (USE_MOCK) return {};
  const { data } = await api('/sessions', { params: { limit: 100 } });
  return Object.fromEntries(data.map((s) => [s._id, s]));
}
const withSession = (rows, map) => rows.map((r) => ({ ...r, session: map[r.sessionId] || null }));

export const studentService = {
  async login(email, password) {
    if (USE_MOCK) return mock(M.loginResult);
    return (await api('/auth/login', { method: 'POST', body: { email, password } })).data;
  },
  async logout() {
    if (!USE_MOCK) await api('/auth/logout', { method: 'POST' }).catch(() => {});
  },
  async getDashboard() {
    if (USE_MOCK) return mock(M.dashboard);
    const [res, sessions] = await Promise.all([api('/students/me/dashboard'), sessionMap()]);
    return { ...res.data, recentAttendance: withSession(res.data.recentAttendance, sessions) };
  },
  async getTimetable(from, to) {
    if (USE_MOCK) return mock({ sessions: M.sessions, labels: M.labels });
    const [labels, res] = await Promise.all([
      offeringLabels(), api('/sessions', { params: { from, to, limit: 100 } }),
    ]);
    return { sessions: res.data, labels };
  },
  async getAttendance() {
    if (USE_MOCK) return mock(M.attendance);
    const labels = await offeringLabels();
    const nowIso = new Date().toISOString();
    const summary = await Promise.all(Object.entries(labels).map(async ([offeringId, label]) => {
      const [past, rows] = await Promise.all([
        api('/sessions', { params: { offeringId, to: nowIso, limit: 1 } }),
        api('/students/me/attendance', { params: { offeringId, limit: 100 } }),
      ]);
      const count = (s) => rows.data.filter((r) => r.status === s).length;
      const total = past.pagination.total;
      const present = count('PRESENT'); const late = count('LATE'); const absent = count('ABSENT');
      return { offeringId, ...label, total, present, late, absent,
        percent: total ? Math.round(((present + late) / total) * 100) : null };
    }));
    const [recent, sessions] = await Promise.all([
      api('/students/me/attendance', { params: { limit: 20 } }), sessionMap(),
    ]);
    return { summary, records: withSession(recent.data, sessions) };
  },
  async getGrades() {
    if (USE_MOCK) return mock(M.grades);
    const [labels, res] = await Promise.all([offeringLabels(), api('/students/me/grades', { params: { limit: 100 } })]);
    return res.data.map((g) => ({ ...g, ...labels[g.offeringId] }));
  },
  async getProfile() {
    if (USE_MOCK) return mock(M.profile);
    const me = (await api('/auth/me')).data;
    let department = null;
    if (me.departmentId) department = (await api(`/departments/${me.departmentId}`)).data;
    return { ...me, department };
  },
  async getAnnouncements(q) {
    if (USE_MOCK) {
      const list = M.announcements.filter((a) => !q || (a.title + a.message).toLowerCase().includes(q.toLowerCase()));
      return mock(list);
    }
    return (await api('/announcements', { params: { q, limit: 50 } })).data;
  },
};
