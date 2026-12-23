import { createApp } from '../src/app.js';
import { password } from '../src/auth.js';
import { loadConfig } from '../src/config.js';
import { connect } from '../src/database.js';
import { seedDemo } from './demo-data.js';

async function run() {
  const config = loadConfig();
  if (!config.name.endsWith('_demo')) throw new Error('Seed only a database whose name ends with _demo.');
  const result = password.safeParse(process.env.DEMO_PASSWORD);
  if (!result.success) throw new Error('Set DEMO_PASSWORD to a password between 12 and 128 characters.');
  const { client, db } = await connect(config.uri, config.name);
  try {
    await createApp({ db, config });
    await seedDemo(db, result.data);
    console.log('Fictional demo records are ready. See README.md for account emails.');
  } finally {
    await client.close();
  }
}

run().catch((error) => {
  console.error('Seeding failed:', error.name === 'Error' ? error.message : error.name);
  process.exitCode = 1;
});
