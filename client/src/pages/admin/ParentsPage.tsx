import { useState } from 'react';
import type { ParentRecord } from '../../lib/types';
import { PageHeader, ResourceState, useResource } from './shared';
import { formatDate } from '../../lib/utils';
import { exportCsv } from '../../lib/csv';

export const ParentsPage = () => {
  const [search, setSearch] = useState('');
  const url = search ? `/parents?search=${encodeURIComponent(search)}` : '/parents';
  const { data, loading, error } = useResource<ParentRecord>(url, 'parents', [search]);

  return (
    <div>
      <PageHeader
        title="Parents & Guardians"
        subtitle="Directory of families and their enrolled children."
        action={
          <button
            type="button"
            className="btn-outline text-sm"
            onClick={() => exportCsv(
              data.map((p) => ({ ...p, children: p.children.map((c) => c.full_name).join('; ') })),
              'parents.csv',
              [
                { key: 'full_name', label: 'Name' },
                { key: 'email', label: 'Email' },
                { key: 'phone', label: 'Phone' },
                { key: 'address', label: 'Address' },
                { key: 'children', label: 'Children' },
              ],
            )}
          >
            Export CSV
          </button>
        }
      />

      <div className="mb-5">
        <input
          className="field-input max-w-md"
          placeholder="Search by name, email or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No parents found.">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <div key={p.id} className="rounded-3xl border border-brand-100 bg-white p-5 shadow-card">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 font-extrabold text-brand-600">
                  {p.full_name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-bold text-brand-800">{p.full_name}</div>
                  <div className="truncate text-xs text-brand-400">Joined {formatDate(p.created_at)}</div>
                </div>
              </div>
              <dl className="mt-4 space-y-1 text-sm">
                {p.email && <div className="flex gap-2"><dt className="font-bold text-brand-400">Email</dt><dd className="truncate text-brand-600">{p.email}</dd></div>}
                {p.phone && <div className="flex gap-2"><dt className="font-bold text-brand-400">Phone</dt><dd className="text-brand-600">{p.phone}</dd></div>}
                {p.address && <div className="flex gap-2"><dt className="font-bold text-brand-400">Address</dt><dd className="text-brand-600">{p.address}</dd></div>}
              </dl>
              <div className="mt-4 border-t border-brand-50 pt-3">
                <div className="mb-1 text-xs font-bold uppercase text-brand-400">Children</div>
                {p.children.length === 0 ? (
                  <p className="text-sm text-brand-400">No children on record.</p>
                ) : (
                  <ul className="flex flex-wrap gap-2">
                    {p.children.map((c) => (
                      <li key={c.id} className="chip bg-sunny-100 text-brand-700">{c.full_name}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ))}
        </div>
      </ResourceState>
    </div>
  );
};
