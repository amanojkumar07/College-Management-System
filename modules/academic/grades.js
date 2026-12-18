import { Router } from 'express';
import { z } from 'zod';
import { getEnrollment, getOffering } from '../../src/access.js';
import { allow } from '../../src/auth.js';
import { body, conflict, get, id, list, paging, pathId, query, text } from '../../src/http.js';

const inputSchema = z.strictObject({
  marks: z.number().min(0).max(10000),
  maxMarks: z.number().positive().max(10000),
  letter: text(4).optional(),
  feedback: text(1000).optional(),
}).refine((value) => value.marks <= value.maxMarks, {
  path: ['marks'], message: 'Marks cannot exceed maximum marks.',
});
const status = z.enum(['DRAFT', 'PUBLISHED']);

export const studentGradeFields = {
  offeringId: 1, studentId: 1, marks: 1, maxMarks: 1, letter: 1, feedback: 1,
  status: 1, publishedAt: 1,
};

export function gradeRoutes(db) {
  const router = Router();
  const grades = db.collection('grades');
  const faculty = allow('FACULTY');
  const student = allow('STUDENT');

  router.get('/offerings/:id/grades', faculty, async (req, res) => {
    const offeringId = pathId(req);
    await getOffering(db, offeringId, req.user);
    const options = query(req, paging.omit({ q: true }).extend({
      status: status.optional(), studentId: id.optional(),
    }));
    const filters = { offeringId };
    if (options.status) filters.status = options.status;
    if (options.studentId) filters.studentId = options.studentId;
    res.json(await list(grades, filters, options, { updatedAt: -1 }));
  });

  router.put('/offerings/:id/grades/:studentId', faculty, async (req, res) => {
    const offeringId = pathId(req);
    const studentId = pathId(req, 'studentId');
    await getOffering(db, offeringId, req.user);
    const enrollment = await getEnrollment(db, offeringId, studentId);
    const input = body(req, inputSchema);
    const now = new Date();
    const key = { offeringId, studentId, status: 'DRAFT' };
    const changes = {
      $set: { marks: input.marks, maxMarks: input.maxMarks, letter: input.letter ?? null,
        feedback: input.feedback ?? null, updatedAt: now, updatedBy: req.user._id },
      $setOnInsert: { enrollmentId: enrollment._id, createdAt: now, createdBy: req.user._id,
        statusHistory: [{ status: 'DRAFT', at: now, by: req.user._id }] },
    };
    let data;
    try {
      data = await grades.findOneAndUpdate(key, changes, { upsert: true, returnDocument: 'after' });
    } catch (error) {
      if (error.code !== 11000) throw error;
      data = await grades.findOneAndUpdate(key, changes, { returnDocument: 'after' });
      if (!data) throw conflict('This grade has already been published.');
    }
    res.json({ data });
  });

  router.put('/offerings/:id/grades/:studentId/publication', faculty, async (req, res) => {
    const offeringId = pathId(req);
    const studentId = pathId(req, 'studentId');
    if (req.body !== undefined) body(req, z.strictObject({}));
    await getOffering(db, offeringId, req.user);
    await getEnrollment(db, offeringId, studentId);
    const key = { offeringId, studentId };
    const now = new Date();
    const updated = await grades.findOneAndUpdate({ ...key, status: 'DRAFT' }, {
      $set: { status: 'PUBLISHED', publishedAt: now, publishedBy: req.user._id,
        updatedAt: now, updatedBy: req.user._id },
      $push: { statusHistory: { status: 'PUBLISHED', at: now, by: req.user._id } },
    }, { returnDocument: 'after' });
    const data = updated ?? await get(grades, { ...key, status: 'PUBLISHED' }, 'Draft grade');
    res.json({ data });
  });

  router.get('/students/me/grades', student, async (req, res) => {
    const options = query(req, paging.omit({ q: true }).extend({ offeringId: id.optional() }));
    const filters = { studentId: req.user._id, status: 'PUBLISHED' };
    if (options.offeringId) {
      await getOffering(db, options.offeringId, req.user);
      filters.offeringId = options.offeringId;
    }
    res.json(await list(grades, filters, options, { publishedAt: -1 }, studentGradeFields));
  });
  return router;
}
