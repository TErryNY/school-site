import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';
import { upload, uploadedFileUrl } from '../middleware/upload.js';

const router = Router();

const STATUSES = ['pending', 'approved', 'rejected'];

const createSchema = z.object({
  name: z.string().min(2),
  child_grade: z.string().optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(4),
});

// -------- Public: approved reviews + aggregate stats --------
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await query(
      `SELECT id, name, child_grade, rating, comment, photo_url, is_featured, created_at
         FROM reviews WHERE status = 'approved'
        ORDER BY is_featured DESC, created_at DESC`,
    );
    const stats = await query(
      `SELECT COUNT(*)::int AS total,
              COALESCE(ROUND(AVG(rating)::numeric, 2), 0) AS average
         FROM reviews WHERE status = 'approved'`,
    );
    res.json({
      reviews: rows,
      stats: {
        total: stats.rows[0].total,
        average: Number(stats.rows[0].average),
      },
    });
  }),
);

// -------- Public: submit a review (optional photo) --------
router.post(
  '/',
  upload.single('photo'),
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const photoUrl = req.file ? uploadedFileUrl(req.file.filename) : null;
    const { rows } = await query(
      `INSERT INTO reviews (name, child_grade, rating, comment, photo_url)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id, status`,
      [b.name, b.child_grade || null, b.rating, b.comment, photoUrl],
    );
    res.status(201).json({
      review: rows[0],
      message: 'Thank you! Your review will appear once approved by our team.',
    });
  }),
);

// -------- Admin: all reviews --------
router.get(
  '/admin',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const params = [];
    let sql = 'SELECT * FROM reviews WHERE 1 = 1';
    if (status && STATUSES.includes(status)) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }
    sql += ' ORDER BY created_at DESC';
    const { rows } = await query(sql, params);
    res.json({ reviews: rows });
  }),
);

router.patch(
  '/:id/status',
  requireAuth,
  validate(z.object({ status: z.enum(STATUSES) })),
  asyncHandler(async (req, res) => {
    const approved = req.body.status === 'approved';
    const { rows } = await query(
      `UPDATE reviews
          SET status = $1,
              approved_by = CASE WHEN $2 THEN $3 ELSE NULL END,
              approved_at = CASE WHEN $2 THEN now() ELSE NULL END
        WHERE id = $4 RETURNING *`,
      [req.body.status, approved, req.user.id, req.params.id],
    );
    if (!rows[0]) throw notFound('Review not found');
    res.json({ review: rows[0] });
  }),
);

router.patch(
  '/:id/feature',
  requireAuth,
  validate(z.object({ is_featured: z.boolean() })),
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      'UPDATE reviews SET is_featured = $1 WHERE id = $2 RETURNING *',
      [req.body.is_featured, req.params.id],
    );
    if (!rows[0]) throw notFound('Review not found');
    res.json({ review: rows[0] });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rowCount } = await query('DELETE FROM reviews WHERE id = $1', [req.params.id]);
    if (rowCount === 0) throw notFound('Review not found');
    res.json({ success: true });
  }),
);

export default router;
