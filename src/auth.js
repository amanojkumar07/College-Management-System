import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { body, forbidden, HttpError } from './http.js';

const derive = promisify(scrypt);
const digested = (token) => createHash('sha256').update(token).digest('hex');
const dummySalt = '00000000000000000000000000000000';
const unsignedIn = () => new HttpError(401, 'UNAUTHENTICATED', 'Sign in with a valid token.');

export const email = z.email().max(254).transform((value) => value.toLowerCase());
export const password = z.string().min(12).max(128);
export const publicUser = { name: 1, email: 1, role: 1, departmentId: 1, studentNumber: 1,
  createdAt: 1, updatedAt: 1 };

export async function hashPassword(value) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + (await derive(value, salt, 64)).toString('hex');
}

async function verifyPassword(value, hash) {
  const [salt, digest] = hash ? hash.split(':') : [dummySalt, '0'.repeat(128)];
  const candidate = await derive(value, salt, 64);
  return timingSafeEqual(candidate, Buffer.from(digest, 'hex')) && Boolean(hash);
}

export const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw forbidden();
  next();
};

export function authModule(db, ttlHours) {
  const users = db.collection('users');
  const tokens = db.collection('authTokens');

  async function authenticate(req, res, next) {
    const match = /^Bearer ([a-f0-9]{64})$/i.exec(req.get('authorization') ?? '');
    if (!match) throw unsignedIn();
    const token = await tokens.findOne({ digest: digested(match[1]), expiresAt: { $gt: new Date() } });
    if (!token) throw unsignedIn();
    req.user = await users.findOne({ _id: token.userId }, { projection: publicUser });
    if (!req.user) throw unsignedIn();
    req.authTokenId = token._id;
    next();
  }

  const router = Router();
  router.post('/login', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: () => { throw new HttpError(429, 'TOO_MANY_REQUESTS', 'Try signing in again later.'); },
  }), async (req, res) => {
    const input = body(req, z.strictObject({ email, password: z.string().min(1).max(128) }));
    const user = await users.findOne({ email: input.email });
    if (!await verifyPassword(input.password, user?.passwordHash)) {
      throw new HttpError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
    }
    const { passwordHash, createdBy, ...profile } = user;
    const accessToken = randomBytes(32).toString('hex');
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + ttlHours * 3600000);
    await tokens.insertOne({ digest: digested(accessToken), userId: user._id, expiresAt, createdAt });
    res.json({ data: { accessToken, tokenType: 'Bearer', expiresAt, user: profile } });
  });

  router.get('/me', authenticate, (req, res) => res.json({ data: req.user }));
  router.post('/logout', authenticate, async (req, res) => {
    await tokens.deleteOne({ _id: req.authTokenId });
    res.status(204).end();
  });
  return { router, authenticate };
}
