import { Router } from 'express';
import { query } from '../db/pool.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// -------- Admin dashboard summary --------
router.get(
  '/',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const [
      applications,
      appsByStatus,
      appsByMonth,
      bookings,
      reviews,
      announcements,
      events,
      enquiries,
      parents,
    ] = await Promise.all([
      query('SELECT COUNT(*)::int AS total FROM applications'),
      query('SELECT status, COUNT(*)::int AS count FROM applications GROUP BY status'),
      query(`SELECT to_char(date_trunc('month', submitted_at), 'Mon YYYY') AS month,
                     date_trunc('month', submitted_at) AS sort,
                     COUNT(*)::int AS count
                FROM applications
               WHERE submitted_at > now() - interval '6 months'
               GROUP BY 1, 2 ORDER BY 2`),
      query(`SELECT COUNT(*)::int AS total,
                     COUNT(*) FILTER (WHERE status = 'pending')::int AS pending
                FROM bookings`),
      query(`SELECT COUNT(*)::int AS total,
                     COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
                     COALESCE(ROUND(AVG(rating) FILTER (WHERE status = 'approved')::numeric, 2), 0) AS average
                FROM reviews`),
      query(`SELECT COUNT(*) FILTER (WHERE status = 'published')::int AS published,
                     COUNT(*) FILTER (WHERE status = 'draft')::int AS draft
                FROM announcements`),
      query(`SELECT COUNT(*) FILTER (WHERE start_date >= now())::int AS upcoming FROM events`),
      query(`SELECT COUNT(*) FILTER (WHERE status = 'new')::int AS unread,
                     COUNT(*)::int AS total FROM enquiries`),
      query('SELECT COUNT(*)::int AS total FROM parents'),
    ]);

    const statusMap = Object.fromEntries(appsByStatus.rows.map((r) => [r.status, r.count]));

    res.json({
      applications: {
        total: applications.rows[0].total,
        byStatus: statusMap,
        pending: statusMap.pending || 0,
        approved: statusMap.approved || 0,
        byMonth: appsByMonth.rows.map((r) => ({ month: r.month, count: r.count })),
      },
      bookings: bookings.rows[0],
      reviews: {
        total: reviews.rows[0].total,
        pending: reviews.rows[0].pending,
        average: Number(reviews.rows[0].average),
      },
      announcements: announcements.rows[0],
      events: events.rows[0],
      enquiries: enquiries.rows[0],
      parents: parents.rows[0],
    });
  }),
);

export default router;
