import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { Application, ApplicationStatus } from '../../lib/types';
import { PageHeader, FilterTabs, ResourceState, StatusPill, useResource } from './shared';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../lib/toast';
import { formatDate, formatDateTime } from '../../lib/utils';
import { exportCsv } from '../../lib/csv';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'reviewing', label: 'Reviewing' },
  { key: 'approved', label: 'Approved' },
  { key: 'waitlisted', label: 'Waitlisted' },
  { key: 'rejected', label: 'Rejected' },
];

const STATUSES: ApplicationStatus[] = ['pending', 'reviewing', 'approved', 'waitlisted', 'rejected'];

export const ApplicationsPage = () => {
  const { notify } = useToast();
  const [filter, setFilter] = useState('all');
  const url = filter === 'all' ? '/applications' : `/applications?status=${filter}`;
  const { data, setData, loading, error } = useResource<Application>(url, 'applications', [filter]);
  const [selected, setSelected] = useState<Application | null>(null);
  const [notes, setNotes] = useState('');

  const updateStatus = async (id: string, status: ApplicationStatus) => {
    try {
      const res = await api.patch<{ application: Application }>(`/applications/${id}/status`, { status, admin_notes: notes || null });
      setData((prev) => prev.map((a) => (a.id === id ? res.data.application : a)));
      setSelected(res.data.application);
      notify(`Application marked as ${status}.`, 'success');
    } catch (err) {
      notify(apiError(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Applications"
        subtitle="Review and process admission applications."
        action={
          <button type="button" className="btn-outline text-sm" onClick={() => exportCsv(data, 'applications.csv', [
            { key: 'application_number', label: 'Application #' },
            { key: 'child_name', label: 'Child' },
            { key: 'parent_name', label: 'Parent' },
            { key: 'parent_email', label: 'Email' },
            { key: 'parent_phone', label: 'Phone' },
            { key: 'preferred_grade', label: 'Grade' },
            { key: 'preferred_term', label: 'Term' },
            { key: 'status', label: 'Status' },
            { key: 'submitted_at', label: 'Submitted' },
          ])}>
            Export CSV
          </button>
        }
      />
      <FilterTabs options={TABS} value={filter} onChange={setFilter} />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No applications found.">
        <div className="overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-brand-50 text-xs font-bold uppercase text-brand-500">
                <tr>
                  <th className="px-4 py-3">Application #</th>
                  <th className="px-4 py-3">Child</th>
                  <th className="px-4 py-3">Parent</th>
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-50">
                {data.map((a) => (
                  <tr key={a.id} className="hover:bg-brand-50/50">
                    <td className="px-4 py-3 font-bold text-brand-700">{a.application_number}</td>
                    <td className="px-4 py-3">{a.child_name}</td>
                    <td className="px-4 py-3">{a.parent_name}</td>
                    <td className="px-4 py-3">{a.preferred_grade || '—'}</td>
                    <td className="px-4 py-3 text-brand-400">{formatDate(a.submitted_at)}</td>
                    <td className="px-4 py-3"><StatusPill status={a.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        className="font-bold text-brand-500 hover:text-brand-700"
                        onClick={() => { setSelected(a); setNotes(a.admin_notes || ''); }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ResourceState>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.application_number} maxWidth="max-w-2xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-2"><StatusPill status={selected.status} /></div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Detail label="Child name" value={selected.child_name} />
              <Detail label="Age" value={selected.age?.toString()} />
              <Detail label="Date of birth" value={formatDate(selected.date_of_birth)} />
              <Detail label="Preferred grade" value={selected.preferred_grade} />
              <Detail label="Preferred term" value={selected.preferred_term} />
              <Detail label="Previous school" value={selected.previous_school} />
              <Detail label="Parent" value={selected.parent_name} />
              <Detail label="Phone" value={selected.parent_phone} />
              <Detail label="Email" value={selected.parent_email} />
              <Detail label="Emergency contact" value={selected.emergency_contact} />
              <Detail label="Submitted" value={formatDateTime(selected.submitted_at)} />
            </dl>
            {selected.medical_notes && (
              <div className="rounded-2xl bg-rose-50 p-4 text-sm">
                <div className="font-bold text-rose-700">Medical notes</div>
                <p className="text-rose-600">{selected.medical_notes}</p>
              </div>
            )}
            <div>
              <label className="field-label" htmlFor="app-notes">Admin notes</label>
              <textarea id="app-notes" className="field-input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => updateStatus(selected.id, s)}
                  disabled={selected.status === s}
                  className="btn-outline text-sm capitalize disabled:opacity-40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

const Detail = ({ label, value }: { label: string; value?: string | null }) => (
  <div>
    <dt className="font-bold text-brand-400">{label}</dt>
    <dd className="text-brand-700">{value || '—'}</dd>
  </div>
);
