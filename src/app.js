import { existsSync } from 'node:fs';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { authModule } from './auth.js';
import { coreRoutes } from './core-routes.js';
import { createCoreIndexes } from './database.js';
import { errorHandler, HttpError, notFound } from './http.js';

const academicEntry = new URL('../modules/academic/index.js', import.meta.url);

export async function createApp({ db, config, logger }) {
  const academic = existsSync(academicEntry) ? await import(academicEntry.href) : null;
  if (config.requireAcademic && !academic) throw new Error('The academic module is required.');
  await createCoreIndexes(db);
  if (academic) await academic.createAcademicIndexes(db);

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', config.proxyHops ?? 0);
  app.use(helmet());
  app.use(cors({ origin: config.origins ?? [], methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'] }));
  app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use(express.json({ limit: '32kb' }));

  app.get('/health', async (req, res) => {
    try {
      await db.command({ ping: 1 });
    } catch {
      throw new HttpError(503, 'DATABASE_UNAVAILABLE', 'The database is unavailable. Try again.');
    }
    res.json({ data: { status: 'ok', modules: academic ? ['core', 'academic'] : ['core'] } });
  });

  const { router, authenticate } = authModule(db, config.ttlHours ?? 8);
  app.use('/api/auth', router);
  const api = express.Router();
  api.use(authenticate, coreRoutes(db));
  if (academic) api.use(academic.academicRoutes(db));
  app.use('/api', api);
  app.use((req, res, next) => next(notFound('Endpoint')));
  app.use(errorHandler(logger));
  return app;
}
