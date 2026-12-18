import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { connect } from './database.js';

async function start() {
  const config = loadConfig();
  const { client, db } = await connect(config.uri, config.name);
  try {
    const app = await createApp({ db, config });
    const server = app.listen(config.port, '0.0.0.0', () => {
      console.log('College Management API listening on port ' + config.port);
    });
    server.on('error', async (error) => {
      console.error('Could not listen:', error.code);
      await client.close();
      process.exitCode = 1;
    });
    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, () => {
        server.close(async () => { await client.close(); });
      });
    }
  } catch (error) {
    await client.close();
    throw error;
  }
}

start().catch((error) => {
  console.error('API startup failed:', error.name === 'Error' ? error.message : error.name);
  process.exitCode = 1;
});
