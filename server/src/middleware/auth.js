import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { unauthorized, forbidden } from '../utils/httpError.js';

/**
 * Sign a JWT for an authenticated user.
 * @param {{ id: string, email: string, role: string, name: string }} user
 */
export const signToken = (user) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role, name: user.name },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn },
  );

/**
 * Extract a bearer token from the Authorization header or the auth cookie.
 * @param {import('express').Request} req
 */
const extractToken = (req) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    return header.slice(7);
  }
  if (req.cookies?.token) {
    return req.cookies.token;
  }
  return null;
};

/** Require a valid admin/staff token. Attaches `req.user`. */
export const requireAuth = (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next(unauthorized('Authentication required'));
  }
  try {
    const payload = jwt.verify(token, env.jwt.secret);
    req.user = {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      name: payload.name,
    };
    return next();
  } catch {
    return next(unauthorized('Invalid or expired session'));
  }
};

/** Restrict a route to specific roles (defaults to admin only). */
export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(unauthorized('Authentication required'));
  }
  if (roles.length && !roles.includes(req.user.role)) {
    return next(forbidden('You do not have permission to perform this action'));
  }
  return next();
};
