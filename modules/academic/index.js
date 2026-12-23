import { Router } from 'express';
import { z } from 'zod';
import { getClassSession, getEnrollment, getOffering } from '../../src/access.js';
import { allow } from '../../src/auth.js';
import { body, get, id, insert, list, paging, pathId, query, search, text } from '../../src/http.js';
import { gradeRoutes } from './grades.js';
import { studentDashboard } from './dashboard.js';

const attendanceStatus = z.enum(['PRESENT', 'ABSENT', 'LATE']);
const audience = z.enum(['ALL', 'STUDENT', 'FACULTY']);

export async function createAcademicIndexes(db) {
  const index = (collection, keys, options) => db.collection(collection).createIndex(keys, options);
  await Promise.all([
    index('attendance', { sessionId: 1, studentId: 1 }, { unique: true }),
    index('attendance', { studentId: 1, updatedAt: -1 }),
    index('grades', { offeringId: 1, studentId: 1 }, { unique: true }),
    index('grades', { studentId: 1, status: 1, publishedAt: -1 }),
    index('announcements', { audience: 1, createdAt: -1 }),
  ]);
}

export function announcementAudience(user) {
  if (user.role === 'ADMIN') return {};
  return { audience: { $in: ['ALL', user.role] } };
}

export function academicRoutes(db) {
  const router = Router();
  const attendance = db.collection('attendance');
  const announcements = db.collection('announcements');

  router.get('/sessions/:id/attendance', async (req, res) => {
    const sessionId = pathId(req);
    await getClassSession(db, sessionId, req.user);
    const options = query(req, paging.omit({ q: true }).extend({ status: attendanceStatus.optional() }));
    const filters = { sessionId };
    if (req.user.role === 'STUDENT') filters.studentId = req.user._id;
    if (options.status) filters.status = options.status;
    res.json(await list(attendance, filters, options, { createdAt: 1 }));
  });

  router.put('/sessions/:id/attendance/:studentId', allow('FACULTY'), async (req, res) => {
    const sessionId = pathId(req);
    const studentId = pathId(req, 'studentId');
    const { status } = body(req, z.strictObject({ status: attendanceStatus }));
    const session = await getClassSession(db, sessionId, req.user);
    const enrollment = await getEnrollment(db, session.offeringId, studentId);
    const key = { sessionId, studentId };
    const now = new Date();
    const changes = {
      $set: { status, updatedAt: now, updatedBy: req.user._id },
      $setOnInsert: { offeringId: session.offeringId, enrollmentId: enrollment._id,
        createdAt: now, createdBy: req.user._id },
    };
    let data;
    try {
      data = await attendance.findOneAndUpdate(key, changes, { upsert: true, returnDocument: 'after' });
    } catch (error) {
      if (error.code !== 11000) throw error;
      data = await attendance.findOneAndUpdate(key, changes, { returnDocument: 'after' });
      if (!data) throw error;
    }
    res.json({ data });
  });

  router.get('/students/me/attendance', allow('STUDENT'), async (req, res) => {
    const options = query(req, paging.omit({ q: true }).extend({
      offeringId: id.optional(), status: attendanceStatus.optional(),
    }));
    const filters = { studentId: req.user._id };
    if (options.offeringId) {
      await getOffering(db, options.offeringId, req.user);
      filters.offeringId = options.offeringId;
    }
    if (options.status) filters.status = options.status;
    res.json(await list(attendance, filters, options, { updatedAt: -1 }));
  });

  router.use(gradeRoutes(db));
  router.get('/announcements', async (req, res) => {
    const options = query(req, paging.extend({ audience: audience.optional() }));
    const filters = { ...announcementAudience(req.user), ...search(options.q, ['title', 'message']) };
    const selected = options.audience ? { $and: [filters, { audience: options.audience }] } : filters;
    res.json(await list(announcements, selected, options, { createdAt: -1 }));
  });
  router.get('/announcements/:id', async (req, res) => {
    const filters = { _id: pathId(req), ...announcementAudience(req.user) };
    res.json({ data: await get(announcements, filters, 'Announcement') });
  });
  router.post('/announcements', allow('ADMIN'), async (req, res) => {
    const input = body(req, z.strictObject({ title: text(120), message: text(2000), audience }));
    res.status(201).json({ data: await insert(announcements, input, req.user) });
  });

  router.get('/students/me/dashboard', allow('STUDENT'), async (req, res) => {
    res.json({ data: await studentDashboard(db, req.user, announcementAudience(req.user)) });
  });

  return router;
}
