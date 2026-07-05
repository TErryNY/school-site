import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import type { Analytics } from '../../lib/types';
import { PageHeader, Card } from './shared';
import { LoadingBlock } from '../../components/ui/Spinner';
import { cx } from '../../lib/utils';

const StatCard = ({ icon, label, value, to, accent }: {
  icon: string; label: string; value: number | string; to: string; accent: string;
}) => (
  <Link to={to} className="group">
    <div className="flex items-center gap-4 rounded-3xl border border-brand-100 bg-white p-5 shadow-card transition group-hover:-translate-y-1 group-hover:shadow-soft">
      <span className={cx('grid h-14 w-14 place-items-center rounded-2xl text-2xl', accent)} aria-hidden="true">{icon}</span>
      <div>
        <div className="font-display text-3xl font-extrabold text-brand-800">{value}</div>
        <div className="text-sm font-bold text-brand-400">{label}</div>
      </div>
    </div>
  </Link>
);

export const DashboardPage = () => {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    api.get<Analytics>('/analytics').then((res) => setData(res.data)).catch(() => {});
  }, []);

  if (!data) return <LoadingBlock label="Loading dashboard…" />;

  const maxMonth = Math.max(1, ...data.applications.byMonth.map((m) => m.count));

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="An overview of activity across the school portal." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon="📝" label="Total Applications" value={data.applications.total} to="/admin/applications" accent="bg-brand-100" />
        <StatCard icon="⏳" label="Pending Applications" value={data.applications.pending} to="/admin/applications" accent="bg-amber-100" />
        <StatCard icon="📆" label="Bookings" value={data.bookings.total} to="/admin/bookings" accent="bg-emerald-100" />
        <StatCard icon="⭐" label="Reviews to Approve" value={data.reviews.pending} to="/admin/reviews" accent="bg-sunny-100" />
        <StatCard icon="👨‍👩‍👧" label="Parents" value={data.parents.total} to="/admin/parents" accent="bg-violet-100" />
        <StatCard icon="📣" label="Published Notices" value={data.announcements.published} to="/admin/announcements" accent="bg-brand-100" />
        <StatCard icon="📅" label="Upcoming Events" value={data.events.upcoming} to="/admin/events" accent="bg-teal-100" />
        <StatCard icon="✉️" label="Unread Enquiries" value={data.enquiries.unread} to="/admin/enquiries" accent="bg-rose-100" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 font-display text-lg font-extrabold text-brand-800">Applications (last 6 months)</h3>
          {data.applications.byMonth.length === 0 ? (
            <p className="py-10 text-center text-brand-400">No application data yet.</p>
          ) : (
            <div className="flex h-52 items-end justify-around gap-3">
              {data.applications.byMonth.map((m) => (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                  <div className="text-sm font-extrabold text-brand-700">{m.count}</div>
                  <div
                    className="w-full max-w-[3rem] rounded-t-2xl bg-gradient-to-t from-brand-400 to-brand-500"
                    style={{ height: `${(m.count / maxMonth) * 100}%`, minHeight: '8px' }}
                  />
                  <div className="text-xs font-semibold text-brand-400">{m.month.split(' ')[0]}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="mb-4 font-display text-lg font-extrabold text-brand-800">Applications by status</h3>
          <div className="space-y-3">
            {Object.entries(data.applications.byStatus).length === 0 && (
              <p className="text-brand-400">No applications yet.</p>
            )}
            {Object.entries(data.applications.byStatus).map(([status, count]) => (
              <div key={status}>
                <div className="mb-1 flex justify-between text-sm font-bold text-brand-600">
                  <span className="capitalize">{status}</span>
                  <span>{count}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-brand-50">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(count / data.applications.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-2xl bg-sunny-100 p-4 text-center">
            <div className="font-display text-2xl font-extrabold text-brand-800">{data.reviews.average.toFixed(1)} ★</div>
            <div className="text-sm font-bold text-brand-500">Average parent rating ({data.reviews.total} reviews)</div>
          </div>
        </Card>
      </div>
    </div>
  );
};
