import { z } from 'zod';

export function loadConfig(env = process.env) {
  const config = z.object({
    MONGODB_URI: z.string().regex(/^mongodb(?:\+srv)?:\/\//),
    MONGODB_DB: z.string().regex(/^[A-Za-z0-9_-]{1,63}$/),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    TOKEN_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(8),
    TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
    CORS_ORIGINS: z.string().default('http://localhost:3000'),
    REQUIRE_ACADEMIC_MODULE: z.enum(['0', '1']).default('0'),
  }).safeParse(env);
  if (!config.success) {
    throw new Error('Check these environment variables: ' +
      config.error.issues.map((issue) => issue.path.join('.')).join(', '));
  }
  const values = config.data;
  const origins = values.CORS_ORIGINS.split(',').map((value) => value.trim()).filter(Boolean);
  if (origins.some((value) => {
    const url = URL.parse(value);
    return !url || !['http:', 'https:'].includes(url.protocol) || url.origin !== value;
  })) throw new Error('CORS_ORIGINS must contain comma-separated HTTP(S) origins without paths.');
  return { uri: values.MONGODB_URI, name: values.MONGODB_DB, port: values.PORT,
    ttlHours: values.TOKEN_TTL_HOURS, proxyHops: values.TRUST_PROXY_HOPS, origins,
    requireAcademic: values.REQUIRE_ACADEMIC_MODULE === '1' };
}
