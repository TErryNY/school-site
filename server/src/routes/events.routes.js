import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';

const router = Router();

const CATEGORIES = ['sports', 'open-day', 'meeting', 'graduation', 'holiday', 'tour', 'general'];

const upsertSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().optional().nullable(),
  category: z.enum(CATEGORIES).default('general'),
  start_date: z.string().datetime(),
  end_date: z.string().datetime().nullish(),
  location: z.string().optional().nullable(),
  all_day: z.boolean().default(false),
});

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { from, to } = req.query;
    const params = [];
    let sql = 'SELECT * FROM events WHERE 1 = 1';
    if (from) {
      params.push(from);
      sql += ` AND start_date >= $${params.length}`;
    }
    if (to) {
      params.push(to);
      sql += ` AND start_date <= $${params.length}`;
    }
    sql += ' ORDER BY start_date ASC';
    const { rows } = await query(sql, params);
    res.json({ events: rows });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { rows } = await query('SELECT * FROM events WHERE id = $1', [req.params.id]);
    if (!rows[0]) throw notFound('Event not found');
    res.json({ event: rows[0] });
  }),
);

router.post(
  '/',
  requireAuth,
  validate(upsertSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await query(
      `INSERT INTO events (title, description, category, start_date, end_date, location, all_day, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [b.title, b.description ?? null, b.category, b.start_date, b.end_date ?? null,
       b.location ?? null, b.all_day, req.user.id],
    );
    res.status(201).json({ event: rows[0] });
  }),
);

router.put(
  '/:id',
  requireAuth,
  validate(upsertSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await query(
      `UPDATE events SET title=$1, description=$2, category=$3, start_date=$4, end_date=$5,
         location=$6, all_day=$7, updated_at=now() WHERE id=$8 RETURNING *`,
      [b.title, b.description ?? null, b.category, b.start_date, b.end_date ?? null,
       b.location ?? null, b.all_day, req.params.id],
    );
    if (!rows[0]) throw notFound('Event not found');
    res.json({ event: rows[0] });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rowCount } = await query('DELETE FROM events WHERE id = $1', [req.params.id]);
    if (rowCount === 0) throw notFound('Event not found');
    res.json({ success: true });
  }),
);

export default router;
