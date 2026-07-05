import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { Booking, BookingStatus } from '../../lib/types';
import { PageHeader, FilterTabs, ResourceState, StatusPill, useResource } from './shared';
import { useToast } from '../../lib/toast';
import { formatDate, formatTime, titleCase } from '../../lib/utils';
import { exportCsv } from '../../lib/csv';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const NEXT: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];

export const BookingsAdminPage = () => {
  const { notify } = useToast();
  const [filter, setFilter] = useState('all');
  const url = filter === 'all' ? '/bookings' : `/bookings?status=${filter}`;
  const { data, setData, loading, error } = useResource<Booking>(url, 'bookings', [filter]);

  const setStatus = async (id: string, status: BookingStatus) => {
    try {
      const res = await api.patch<{ booking: Booking }>(`/bookings/${id}/status`, { status });
      setData((prev) => prev.map((b) => (b.id === id ? res.data.booking : b)));
      notify(`Booking ${status}.`, 'success');
    } catch (err) { notify(apiError(err), 'error'); }
  };

  return (
    <div>
      <PageHeader
        title="Bookings"
        subtitle="School visit appointments — tours, admissions and meetings."
        action={
          <button type="button" className="btn-outline text-sm" onClick={() => exportCsv(data, 'bookings.csv', [
            { key: 'parent_name', label: 'Name' },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone' },
            { key: 'reason', label: 'Reason' },
            { key: 'visit_date', label: 'Date' },
            { key: 'visit_time', label: 'Time' },
            { key: 'status', label: 'Status' },
          ])}>
            Export CSV
          </button>
        }
      />
      <FilterTabs options={TABS} value={filter} onChange={setFilter} />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No bookings found.">
        <div className="overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-brand-50 text-xs font-bold uppercase text-brand-500">
                <tr>
                  <th className="px-4 py-3">Visitor</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {data.map((b) => (
                  <tr key={b.id} className="hover:bg-brand-50/50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-brand-700">{b.parent_name}</div>
                      <div className="text-xs text-brand-400">{b.email} · {b.phone}</div>
                    </td>
                    <td className="px-4 py-3">{titleCase(b.reason)}</td>
                    <td className="px-4 py-3">{formatDate(b.visit_date)}</td>
                    <td className="px-4 py-3">{formatTime(b.visit_time)}</td>
                    <td className="px-4 py-3"><StatusPill status={b.status} /></td>
                    <td className="px-4 py-3">
                      <select
                        className="rounded-xl border-2 border-brand-100 bg-white px-2 py-1 text-xs font-bold text-brand-600"
                        value={b.status}
                        onChange={(e) => setStatus(b.id, e.target.value as BookingStatus)}
                        aria-label="Update booking status"
                      >
                        {NEXT.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ResourceState>
    </div>
  );
};
