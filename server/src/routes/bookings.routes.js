import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound, conflict } from '../utils/httpError.js';

const router = Router();

const REASONS = ['admissions', 'tour', 'meeting'];
const STATUSES = ['pending', 'confirmed', 'cancelled', 'completed'];

// Bookable time slots offered to the public (school runs 07:30 - 12:30).
export const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00'];

const createSchema = z.object({
  parent_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(5),
  reason: z.enum(REASONS).default('tour'),
  visit_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
  visit_time: z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM'),
  notes: z.string().optional().nullable(),
});

// -------- Public: which slots are still free on a given date --------
router.get(
  '/availability',
  validate(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }), 'query'),
  asyncHandler(async (req, res) => {
    const { date } = req.query;
    const { rows } = await query(
      `SELECT to_char(visit_time, 'HH24:MI') AS time
         FROM bookings
        WHERE visit_date = $1 AND status <> 'cancelled'`,
      [date],
    );
    const taken = new Set(rows.map((r) => r.time));
    const slots = TIME_SLOTS.map((time) => ({ time, available: !taken.has(time) }));
    res.json({ date, slots });
  }),
);

// -------- Public: create a booking (double-booking protected) --------
router.post(
  '/',
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    try {
      const { rows } = await query(
        `INSERT INTO bookings (parent_name, email, phone, reason, visit_date, visit_time, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         RETURNING *`,
        [b.parent_name, b.email, b.phone, b.reason, b.visit_date, b.visit_time, b.notes ?? null],
      );
      res.status(201).json({ booking: rows[0] });
    } catch (err) {
      if (err.code === '23505') {
        throw conflict('That time slot is already booked. Please choose another time.');
      }
      throw err;
    }
  }),
);

// -------- Admin --------
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const params = [];
    let sql = 'SELECT * FROM bookings WHERE 1 = 1';
    if (status && STATUSES.includes(status)) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }
    sql += ' ORDER BY visit_date ASC, visit_time ASC';
    const { rows } = await query(sql, params);
    res.json({ bookings: rows });
  }),
);

router.patch(
  '/:id/status',
  requireAuth,
  validate(z.object({ status: z.enum(STATUSES) })),
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [req.body.status, req.params.id],
    );
    if (!rows[0]) throw notFound('Booking not found');
    res.json({ booking: rows[0] });
  }),
);

export default router;
