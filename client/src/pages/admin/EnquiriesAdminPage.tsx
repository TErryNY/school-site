import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { Enquiry } from '../../lib/types';
import { PageHeader, FilterTabs, ResourceState, StatusPill, useResource } from './shared';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../lib/toast';
import { formatDateTime } from '../../lib/utils';

const TABS = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'read', label: 'Read' },
  { key: 'replied', label: 'Replied' },
  { key: 'closed', label: 'Closed' },
];

export const EnquiriesAdminPage = () => {
  const { notify } = useToast();
  const [filter, setFilter] = useState('all');
  const url = filter === 'all' ? '/enquiries' : `/enquiries?status=${filter}`;
  const { data, setData, loading, error, reload } = useResource<Enquiry>(url, 'enquiries', [filter]);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [reply, setReply] = useState('');

  const openReply = async (e: Enquiry) => {
    setSelected(e);
    setReply(e.reply || '');
    if (e.status === 'new') {
      try {
        await api.patch(`/enquiries/${e.id}/status`, { status: 'read' });
        setData((prev) => prev.map((x) => (x.id === e.id ? { ...x, status: 'read' } : x)));
      } catch { /* non-critical */ }
    }
  };

  const sendReply = async () => {
    if (!selected || !reply.trim()) return;
    try {
      await api.patch(`/enquiries/${selected.id}/reply`, { reply });
      notify('Reply saved.', 'success');
      setSelected(null);
      reload();
    } catch (err) { notify(apiError(err), 'error'); }
  };

  const mailtoHref = selected
    ? `mailto:${selected.email}?subject=${encodeURIComponent('Re: ' + (selected.subject || 'Your enquiry'))}&body=${encodeURIComponent(reply)}`
    : '#';

  return (
    <div>
      <PageHeader title="Enquiries" subtitle="Messages from the contact form." />
      <FilterTabs options={TABS} value={filter} onChange={setFilter} />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No enquiries found.">
        <div className="space-y-3">
          {data.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => openReply(e)}
              className="flex w-full flex-wrap items-center gap-4 rounded-3xl border border-brand-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-brand-800">{e.name}</span>
                  <StatusPill status={e.status} />
                </div>
                <div className="text-xs text-brand-400">{e.subject || 'No subject'} · {formatDateTime(e.created_at)}</div>
                <p className="mt-1 line-clamp-1 text-sm text-brand-500">{e.message}</p>
              </div>
              <span className="text-sm font-bold text-brand-500">Reply →</span>
            </button>
          ))}
        </div>
      </ResourceState>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Enquiry" maxWidth="max-w-xl">
        {selected && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-brand-50 p-4 text-sm">
              <div className="font-bold text-brand-800">{selected.name}</div>
              <div className="text-brand-400">{selected.email}{selected.phone ? ` · ${selected.phone}` : ''}</div>
              {selected.subject && <div className="mt-1 font-semibold text-brand-600">{selected.subject}</div>}
              <p className="mt-2 text-brand-600">{selected.message}</p>
            </div>
            <div>
              <label className="field-label" htmlFor="enq-reply">Your reply</label>
              <textarea id="enq-reply" className="field-input min-h-28" value={reply} onChange={(e) => setReply(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary flex-1 text-sm" onClick={sendReply}>Save reply</button>
              <a href={mailtoHref} className="btn-outline text-sm">Open in email</a>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
