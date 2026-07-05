/**
 * Wrap an async route handler so rejected promises are forwarded to the
 * Express error handling middleware instead of crashing the process.
 * @param {import('express').RequestHandler} fn
 * @returns {import('express').RequestHandler}
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
