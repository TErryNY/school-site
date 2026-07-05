import { badRequest } from '../utils/httpError.js';

/**
 * Build middleware that validates `req[source]` against a zod schema and
 * replaces it with the parsed (and coerced) value.
 * @param {import('zod').ZodTypeAny} schema
 * @param {'body' | 'query' | 'params'} [source]
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return next(badRequest('Validation failed', details));
  }
  req[source] = result.data;
  return next();
};
