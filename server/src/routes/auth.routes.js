import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth, requireRole, signToken } from '../middleware/auth.js';
import { unauthorized, conflict } from '../utils/httpError.js';
import { isProduction } from '../config/env.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['admin', 'staff']).default('staff'),
});

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: isProduction,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const { rows } = await query(
      'SELECT id, name, email, role, password_hash, is_active FROM users WHERE lower(email) = lower($1)',
      [email],
    );
    const user = rows[0];
    if (!user || !user.is_active) {
      throw unauthorized('Invalid email or password');
    }
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      throw unauthorized('Invalid email or password');
    }

    await query('UPDATE users SET last_login_at = now() WHERE id = $1', [user.id]);
    const token = signToken(user);
    res.cookie('token', token, cookieOptions);
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  }),
);

router.post('/logout', (_req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      'SELECT id, name, email, role, last_login_at, created_at FROM users WHERE id = $1',
      [req.user.id],
    );
    if (!rows[0]) throw unauthorized('Session no longer valid');
    res.json({ user: rows[0] });
  }),
);

// Admin-only: create additional staff/admin accounts.
router.post(
  '/register',
  requireAuth,
  requireRole('admin'),
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    const exists = await query('SELECT 1 FROM users WHERE lower(email) = lower($1)', [email]);
    if (exists.rowCount > 0) {
      throw conflict('A user with this email already exists');
    }
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, lower($2), $3, $4)
       RETURNING id, name, email, role, created_at`,
      [name, email, hash, role],
    );
    res.status(201).json({ user: rows[0] });
  }),
);

export default router;
