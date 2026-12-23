import { MongoClient } from 'mongodb';

export async function connect(uri, name) {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 10000,
  });
  try {
    await client.connect();
    const db = client.db(name);
    await db.command({ ping: 1 });
    return { client, db };
  } catch (error) {
    await client.close();
    throw error;
  }
}

export async function createCoreIndexes(db) {
  const index = (collection, keys, options) => db.collection(collection).createIndex(keys, options);
  await Promise.all([
    index('users', { email: 1 }, { unique: true }),
    index('users', { role: 1, name: 1 }),
    index('users', { studentNumber: 1 }, {
      unique: true, partialFilterExpression: { studentNumber: { $exists: true } },
    }),
    index('authTokens', { digest: 1 }, { unique: true }),
    index('authTokens', { expiresAt: 1 }, { expireAfterSeconds: 0 }),
    index('departments', { code: 1 }, { unique: true }),
    index('courses', { code: 1 }, { unique: true }),
    index('courses', { departmentId: 1 }),
    index('offerings', { courseId: 1, term: 1, section: 1 }, { unique: true }),
    index('offerings', { facultyId: 1, term: 1 }),
    index('enrollments', { offeringId: 1, studentId: 1 }, { unique: true }),
    index('enrollments', { studentId: 1, offeringId: 1 }),
    index('classSessions', { offeringId: 1, startsAt: 1 }, { unique: true }),
    index('classSessions', { startsAt: 1 }),
  ]);
}
