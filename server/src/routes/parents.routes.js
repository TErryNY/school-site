import { Router } from 'express';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';

const router = Router();

// -------- Admin: list parents with their children --------
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { search } = req.query;
    const params = [];
    let sql = `
      SELECT p.*,
             COALESCE(
               json_agg(
                 json_build_object('id', c.id, 'full_name', c.full_name,
                                   'date_of_birth', c.date_of_birth, 'gender', c.gender)
               ) FILTER (WHERE c.id IS NOT NULL), '[]'
             ) AS children
        FROM parents p
        LEFT JOIN children c ON c.parent_id = p.id`;
    if (search) {
      params.push(`%${search}%`);
      sql += ` WHERE p.full_name ILIKE $1 OR p.email ILIKE $1 OR p.phone ILIKE $1`;
    }
    sql += ' GROUP BY p.id ORDER BY p.created_at DESC';
    const { rows } = await query(sql, params);
    res.json({ parents: rows });
  }),
);

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query('SELECT * FROM parents WHERE id = $1', [req.params.id]);
    if (!rows[0]) throw notFound('Parent not found');
    const children = await query('SELECT * FROM children WHERE parent_id = $1', [req.params.id]);
    const applications = await query(
      'SELECT id, application_number, child_name, status, submitted_at FROM applications WHERE parent_id = $1 ORDER BY submitted_at DESC',
      [req.params.id],
    );
    res.json({ parent: rows[0], children: children.rows, applications: applications.rows });
  }),
);

export default router;
