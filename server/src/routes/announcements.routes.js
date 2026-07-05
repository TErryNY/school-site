import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';

const router = Router();

const CATEGORIES = ['event', 'academic', 'general', 'urgent'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const STATUSES = ['draft', 'published', 'archived'];

const upsertSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().min(2),
  category: z.enum(CATEGORIES).default('general'),
  priority: z.enum(PRIORITIES).default('normal'),
  status: z.enum(STATUSES).default('published'),
  posted_at: z.string().datetime().optional(),
  publish_at: z.string().datetime().nullish(),
  expiry_date: z.string().datetime().nullish(),
});

// -------- Public: list active, published announcements --------
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category } = req.query;
    const params = [];
    let sql = `
      SELECT id, title, description, category, priority, status, posted_at, expiry_date, created_at,
             (posted_at > now() - interval '7 days') AS is_new
        FROM announcements
       WHERE status = 'published'
         AND (publish_at IS NULL OR publish_at <= now())
         AND (expiry_date IS NULL OR expiry_date >= now())`;
    if (category && CATEGORIES.includes(category)) {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }
    sql += ' ORDER BY (priority = \'urgent\') DESC, posted_at DESC';
    const { rows } = await query(sql, params);
    res.json({ announcements: rows });
  }),
);

// -------- Admin: full list (all statuses) --------
router.get(
  '/admin',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const { rows } = await query(
      `SELECT a.*, (a.posted_at > now() - interval '7 days') AS is_new
         FROM announcements a
        ORDER BY a.posted_at DESC`,
    );
    res.json({ announcements: rows });
  }),
);

router.post(
  '/',
  requireAuth,
  validate(upsertSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await query(
      `INSERT INTO announcements
        (title, description, category, priority, status, posted_at, publish_at, expiry_date, created_by)
       VALUES ($1,$2,$3,$4,$5, COALESCE($6, now()), $7, $8, $9)
       RETURNING *`,
      [b.title, b.description, b.category, b.priority, b.status,
       b.posted_at ?? null, b.publish_at ?? null, b.expiry_date ?? null, req.user.id],
    );
    res.status(201).json({ announcement: rows[0] });
  }),
);

router.put(
  '/:id',
  requireAuth,
  validate(upsertSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await query(
      `UPDATE announcements SET
         title = $1, description = $2, category = $3, priority = $4, status = $5,
         posted_at = COALESCE($6, posted_at), publish_at = $7, expiry_date = $8, updated_at = now()
       WHERE id = $9
       RETURNING *`,
      [b.title, b.description, b.category, b.priority, b.status,
       b.posted_at ?? null, b.publish_at ?? null, b.expiry_date ?? null, req.params.id],
    );
    if (!rows[0]) throw notFound('Announcement not found');
    res.json({ announcement: rows[0] });
  }),
);

// Quick status change (publish / archive / draft).
router.patch(
  '/:id/status',
  requireAuth,
  validate(z.object({ status: z.enum(STATUSES) })),
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `UPDATE announcements SET status = $1, updated_at = now() WHERE id = $2 RETURNING *`,
      [req.body.status, req.params.id],
    );
    if (!rows[0]) throw notFound('Announcement not found');
    res.json({ announcement: rows[0] });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rowCount } = await query('DELETE FROM announcements WHERE id = $1', [req.params.id]);
    if (rowCount === 0) throw notFound('Announcement not found');
    res.json({ success: true });
  }),
);

export default router;
