import { HttpError } from '../utils/httpError.js';
import { isProduction } from '../config/env.js';

// eslint-disable-next-line no-unused-vars
export const notFoundHandler = (req, res, _next) => {
  res.status(404).json({ error: 'Route not found', path: req.originalUrl });
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // Postgres unique-violation -> 409 Conflict
  if (err?.code === '23505') {
    return res.status(409).json({ error: 'A record with these details already exists.' });
  }

  if (!isProduction) {
    console.error(err);
  }

  return res.status(500).json({
    error: 'Internal server error',
    ...(isProduction ? {} : { message: err.message }),
  });
};
