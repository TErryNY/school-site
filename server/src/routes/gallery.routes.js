import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound, badRequest } from '../utils/httpError.js';
import { upload, uploadedFileUrl } from '../middleware/upload.js';

const router = Router();

const CATEGORIES = ['classrooms', 'outdoor-play', 'graduation', 'learning-activities', 'sports', 'events'];

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { category } = req.query;
    const params = [];
    let sql = 'SELECT id, title, caption, category, image_url, created_at FROM gallery WHERE 1 = 1';
    if (category && CATEGORIES.includes(category)) {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }
    sql += ' ORDER BY sort_order ASC, created_at DESC';
    const { rows } = await query(sql, params);
    res.json({ images: rows, categories: CATEGORIES });
  }),
);

// -------- Admin: upload an image (multipart) or register a URL --------
router.post(
  '/',
  requireAuth,
  upload.single('image'),
  validate(z.object({
    title: z.string().optional().nullable(),
    caption: z.string().optional().nullable(),
    category: z.enum(CATEGORIES),
    image_url: z.string().url().optional().nullable(),
  })),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const imageUrl = req.file ? uploadedFileUrl(req.file.filename) : b.image_url;
    if (!imageUrl) {
      throw badRequest('An uploaded image file or an image_url is required');
    }
    const { rows } = await query(
      `INSERT INTO gallery (title, caption, category, image_url, uploaded_by)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [b.title || null, b.caption || null, b.category, imageUrl, req.user.id],
    );
    res.status(201).json({ image: rows[0] });
  }),
);

router.delete(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rowCount } = await query('DELETE FROM gallery WHERE id = $1', [req.params.id]);
    if (rowCount === 0) throw notFound('Image not found');
    res.json({ success: true });
  }),
);

export default router;
