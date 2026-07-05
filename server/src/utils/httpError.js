/**
 * Lightweight error class carrying an HTTP status code so the central
 * error handler can respond appropriately.
 */
export class HttpError extends Error {
  /**
   * @param {number} status HTTP status code.
   * @param {string} message Human readable message.
   * @param {unknown} [details] Optional structured details (e.g. validation).
   */
  constructor(status, message, details) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (msg = 'Bad request', details) => new HttpError(400, msg, details);
export const unauthorized = (msg = 'Unauthorized') => new HttpError(401, msg);
export const forbidden = (msg = 'Forbidden') => new HttpError(403, msg);
export const notFound = (msg = 'Not found') => new HttpError(404, msg);
export const conflict = (msg = 'Conflict') => new HttpError(409, msg);
