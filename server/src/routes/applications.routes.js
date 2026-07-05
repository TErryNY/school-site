import { Router } from 'express';
import { z } from 'zod';
import { query, withTransaction } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { notFound } from '../utils/httpError.js';
import { generateApplicationNumber } from '../utils/applicationNumber.js';

const router = Router();

const createSchema = z.object({
  parent_name: z.string().min(2),
  phone: z.string().min(5),
  email: z.string().email(),
  child_name: z.string().min(2),
  date_of_birth: z.string().optional().nullable(),
  age: z.coerce.number().int().min(0).max(12).optional().nullable(),
  preferred_grade: z.string().optional().nullable(),
  preferred_term: z.string().optional().nullable(),
  previous_school: z.string().optional().nullable(),
  medical_notes: z.string().optional().nullable(),
  emergency_contact: z.string().optional().nullable(),
});

const STATUSES = ['pending', 'reviewing', 'approved', 'rejected', 'waitlisted'];

// -------- Public: submit an application --------
router.post(
  '/',
  validate(createSchema),
  asyncHandler(async (req, res) => {
    const b = req.body;
    const result = await withTransaction(async (client) => {
      // Upsert the parent by email so returning families reuse a record.
      const parentRes = await client.query(
        `INSERT INTO parents (full_name, email, phone)
         VALUES ($1, $2, $3)
         ON CONFLICT (lower(email)) WHERE email IS NOT NULL
         DO UPDATE SET full_name = EXCLUDED.full_name, phone = EXCLUDED.phone, updated_at = now()
         RETURNING id`,
        [b.parent_name, b.email, b.phone],
      );
      const parentId = parentRes.rows[0].id;

      const childRes = await client.query(
        `INSERT INTO children (parent_id, full_name, date_of_birth)
         VALUES ($1, $2, $3) RETURNING id`,
        [parentId, b.child_name, b.date_of_birth || null],
      );
      const childId = childRes.rows[0].id;

      const applicationNumber = await generateApplicationNumber(client);
      const appRes = await client.query(
        `INSERT INTO applications
          (application_number, parent_id, child_id, parent_name, parent_phone, parent_email,
           child_name, date_of_birth, age, preferred_grade, preferred_term, previous_school,
           medical_notes, emergency_contact)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
         RETURNING id, application_number, status, submitted_at`,
        [
          applicationNumber, parentId, childId, b.parent_name, b.phone, b.email,
          b.child_name, b.date_of_birth || null, b.age ?? null, b.preferred_grade || null,
          b.preferred_term || null, b.previous_school || null, b.medical_notes || null,
          b.emergency_contact || null,
        ],
      );
      return appRes.rows[0];
    });

    res.status(201).json({ application: result });
  }),
);

// -------- Admin: list with optional status filter --------
router.get(
  '/',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { status, search } = req.query;
    const params = [];
    let sql = 'SELECT * FROM applications WHERE 1 = 1';
    if (status && STATUSES.includes(status)) {
      params.push(status);
      sql += ` AND status = $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      sql += ` AND (parent_name ILIKE $${params.length} OR child_name ILIKE $${params.length} OR application_number ILIKE $${params.length})`;
    }
    sql += ' ORDER BY submitted_at DESC';
    const { rows } = await query(sql, params);
    res.json({ applications: rows });
  }),
);

router.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { rows } = await query('SELECT * FROM applications WHERE id = $1', [req.params.id]);
    if (!rows[0]) throw notFound('Application not found');
    res.json({ application: rows[0] });
  }),
);

router.patch(
  '/:id/status',
  requireAuth,
  validate(z.object({ status: z.enum(STATUSES), admin_notes: z.string().optional().nullable() })),
  asyncHandler(async (req, res) => {
    const { status, admin_notes } = req.body;
    const { rows } = await query(
      `UPDATE applications
          SET status = $1,
              admin_notes = COALESCE($2, admin_notes),
              reviewed_by = $3,
              reviewed_at = now()
        WHERE id = $4
        RETURNING *`,
      [status, admin_notes ?? null, req.user.id, req.params.id],
    );
    if (!rows[0]) throw notFound('Application not found');
    res.json({ application: rows[0] });
  }),
);

export default router;
