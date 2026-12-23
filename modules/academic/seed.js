import { ObjectId } from 'mongodb';

export async function seedAcademic(db, metadata) {
  await db.collection('announcements').updateOne(
    { _id: new ObjectId('d60100000000000000000000') },
    { $setOnInsert: {
      ...metadata, title: 'Welcome to the demo semester', audience: 'ALL',
      message: 'Check your timetable for the next Data Structures lab.',
    } },
    { upsert: true },
  );
}
