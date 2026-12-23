import { ObjectId } from 'mongodb';
import { z } from 'zod';

export class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const notFound = (resource) =>
  new HttpError(404, 'NOT_FOUND', resource + ' was not found.');
export const forbidden = () =>
  new HttpError(403, 'FORBIDDEN', 'You do not have access to this resource.');
export const conflict = (message) => new HttpError(409, 'CONFLICT', message);
export const invalid = (message) => new HttpError(400, 'VALIDATION_ERROR', message);

export const id = z.string().regex(/^[a-f\d]{24}$/i, 'Expected a MongoDB ObjectId')
  .transform((value) => new ObjectId(value));
export const text = (max) => z.string().trim().min(1).max(max);
export const date = z.iso.datetime({ offset: true }).transform((value) => new Date(value));
export const role = z.enum(['ADMIN', 'FACULTY', 'STUDENT']);

export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Check the supplied fields.',
      result.error.issues.map(({ path, message }) => ({ field: path.join('.'), message })));
  }
  return result.data;
}

export const pathId = (req, name = 'id') => parse(z.object({ [name]: id }), req.params)[name];
export const body = (req, schema) => parse(schema, req.body);
export const query = (req, schema) => parse(schema, req.query);

export const paging = z.strictObject({
  limit: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(100)).optional(),
  page: z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().min(1).max(10000)).optional(),
  q: text(100).optional(),
});

export function search(value, fields) {
  if (!value) return {};
  const regex = new RegExp(RegExp.escape(value), 'i');
  return { $or: fields.map((field) => ({ [field]: regex })) };
}

export async function list(collection, filter, options, sort, projection) {
  const { limit = 25, page = 1 } = options;
  const [data, total] = await Promise.all([
    collection.find(filter, { projection }).sort({ ...sort, _id: 1 })
      .skip((page - 1) * limit).limit(limit).toArray(),
    collection.countDocuments(filter),
  ]);
  return { data, pagination: { page, limit, total } };
}

export async function get(collection, filter, resource, projection) {
  const result = await collection.findOne(filter, { projection });
  if (!result) throw notFound(resource);
  return result;
}

export async function insert(collection, values, actor) {
  const now = new Date();
  const document = { ...values, createdAt: now, updatedAt: now, createdBy: actor._id };
  const { insertedId } = await collection.insertOne(document);
  return { ...document, _id: insertedId };
}

export async function update(collection, filter, values, resource) {
  const document = await collection.findOneAndUpdate(filter, {
    $set: { ...values, updatedAt: new Date() },
  }, { returnDocument: 'after' });
  if (!document) throw notFound(resource);
  return document;
}

export function errorHandler(logger = console) {
  return (error, req, res, next) => {
    if (res.headersSent) return next(error);
    let response = error;
    if (error.code === 11000) {
      response = conflict('A record with these values already exists.');
    } else if (error.type === 'entity.parse.failed' || error instanceof URIError) {
      const message = error instanceof URIError
        ? 'The URL contains invalid encoding.' : 'Request body must be valid JSON.';
      response = invalid(message);
    } else if (error.status === 413) {
      response = new HttpError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large.');
    } else if (error.status === 415) {
      response = new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Send an application/json body.');
    } else if (error.name?.startsWith('Mongo') &&
      /Network|Timeout|ServerSelection|NotConnected/.test(error.name)) {
      response = new HttpError(503, 'DATABASE_UNAVAILABLE', 'The database is unavailable. Try again.');
    }
    if (!(response instanceof HttpError)) {
      logger.error({ method: req.method, error: error.name, code: error.code });
      response = new HttpError(500, 'INTERNAL_ERROR', 'The request could not be completed.');
    }
    const { status, code, message, details } = response;
    return res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
  };
}
