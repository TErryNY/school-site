import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';

const router = Router();

const STATUSES = ['new', 'read', 'replied', 'closed'];

const createSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(4),
});

// -------- Public: submit contact enquiry --------
router.post(
  '/',
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const { rows } = await query(
      `INSERT INTO enquiries (name, email, phone, subject, message)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, created_at`,
      [b.name, b.email, b.phone || null, b.subject || null, b.message],
    );
    res.status(201).json({
      enquiry: rows[0],
      message: 'Thank you for reaching out. Our team will respond shortly.',
    });
  }),
);

// -------- Admin --------
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { status } = req.query;
    const params = [];
    let sql = 'SELECT * FROM enquiries WHERE 1 = 1';
    if (status && STATUSES.includes(status)) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }
    sql += ' ORDER BY created_at DESC';
    const { rows } = await query(sql, params);
    res.json({ enquiries: rows });
  }),
);

router.patch(
  '/:id/reply',
  requireAuth,
  validate(z.object({ reply: z.string().min(1) })),
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `UPDATE enquiries
          SET reply = $1, status = 'replied', replied_at = now(), replied_by = $2
        WHERE id = $3 RETURNING *`,
      [req.body.reply, req.user.id, req.params.id],
    );
    if (!rows[0]) throw notFound('Enquiry not found');
    res.json({ enquiry: rows[0] });
  }),
);

router.patch(
  '/:id/status',
  requireAuth,
  validate(z.object({ status: z.enum(STATUSES) })),
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      'UPDATE enquiries SET status = $1 WHERE id = $2 RETURNING *',
      [req.body.status, req.params.id],
    );
    if (!rows[0]) throw notFound('Enquiry not found');
    res.json({ enquiry: rows[0] });
  }),
);

export default router;
