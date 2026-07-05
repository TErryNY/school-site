import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { Review, ReviewStatus } from '../../lib/types';
import { PageHeader, FilterTabs, ResourceState, StatusPill, useResource } from './shared';
import { StarRating } from '../../components/ui/StarRating';
import { useToast } from '../../lib/toast';
import { formatDate } from '../../lib/utils';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'rejected', label: 'Rejected' },
];

export const ReviewsAdminPage = () => {
  const { notify } = useToast();
  const [filter, setFilter] = useState('all');
  const url = filter === 'all' ? '/reviews/admin' : `/reviews/admin?status=${filter}`;
  const { data, setData, loading, error } = useResource<Review>(url, 'reviews', [filter]);

  const setStatus = async (id: string, status: ReviewStatus) => {
    try {
      const res = await api.patch<{ review: Review }>(`/reviews/${id}/status`, { status });
      setData((prev) => prev.map((r) => (r.id === id ? res.data.review : r)));
      notify(`Review ${status}.`, 'success');
    } catch (err) { notify(apiError(err), 'error'); }
  };

  const toggleFeature = async (r: Review) => {
    try {
      const res = await api.patch<{ review: Review }>(`/reviews/${r.id}/feature`, { is_featured: !r.is_featured });
      setData((prev) => prev.map((x) => (x.id === r.id ? res.data.review : x)));
      notify(res.data.review.is_featured ? 'Review featured.' : 'Review unfeatured.', 'success');
    } catch (err) { notify(apiError(err), 'error'); }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this review?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      setData((prev) => prev.filter((r) => r.id !== id));
      notify('Review deleted.', 'success');
    } catch (err) { notify(apiError(err), 'error'); }
  };

  return (
    <div>
      <PageHeader title="Reviews" subtitle="Moderate parent reviews before they appear publicly." />
      <FilterTabs options={TABS} value={filter} onChange={setFilter} />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No reviews found.">
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((r) => (
            <div key={r.id} className="rounded-3xl border border-brand-100 bg-white p-5 shadow-card">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StarRating value={r.rating} size="sm" />
                  <StatusPill status={r.status} />
                  {r.is_featured && <span className="chip bg-sunny-400 text-brand-800">Featured</span>}
                </div>
                <span className="text-xs text-brand-400">{formatDate(r.created_at)}</span>
              </div>
              <p className="text-sm text-brand-600">“{r.comment}”</p>
              <div className="mt-3 flex items-center gap-3">
                {r.photo_url && <img src={r.photo_url} alt={r.name} className="h-9 w-9 rounded-full object-cover" />}
                <div>
                  <div className="text-sm font-bold text-brand-800">{r.name}</div>
                  {r.child_grade && <div className="text-xs text-brand-400">{r.child_grade}</div>}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {r.status !== 'approved' && <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={() => setStatus(r.id, 'approved')}>Approve</button>}
                {r.status !== 'rejected' && <button type="button" className="btn-ghost px-4 py-1.5 text-xs" onClick={() => setStatus(r.id, 'rejected')}>Reject</button>}
                <button type="button" className="btn-ghost px-4 py-1.5 text-xs" onClick={() => toggleFeature(r)}>
                  {r.is_featured ? 'Unfeature' : 'Feature'}
                </button>
                <button type="button" className="px-4 py-1.5 text-xs font-bold text-rose-500 hover:text-rose-700" onClick={() => remove(r.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </ResourceState>
    </div>
  );
};
