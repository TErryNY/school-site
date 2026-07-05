import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// -------- Public: all settings as a keyed object --------
router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const { rows } = await query('SELECT key, value FROM settings');
    const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    res.json({ settings });
  }),
);

// -------- Admin: upsert a settings key --------
router.put(
  '/:key',
  requireAuth,
  validate(z.object({ value: z.record(z.any()) })),
  asyncHandler(async (req, res) => {
    const { rows } = await query(
      `INSERT INTO settings (key, value) VALUES ($1, $2)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()
       RETURNING key, value`,
      [req.params.key, JSON.stringify(req.body.value)],
    );
    res.json({ setting: rows[0] });
  }),
);

export default router;
