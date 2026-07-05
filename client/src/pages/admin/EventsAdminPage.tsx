import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { SchoolEvent } from '../../lib/types';
import { PageHeader, ResourceState, useResource } from './shared';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../lib/toast';
import { formatDateTime, cx } from '../../lib/utils';
import { EVENT_ACCENT, EVENT_LABEL } from '../../lib/constants';

const CATEGORIES = ['general', 'sports', 'open-day', 'meeting', 'graduation', 'holiday', 'tour'] as const;

const emptyForm = { title: '', description: '', category: 'general', start_date: '', location: '' };

// Convert an ISO string to the value a datetime-local input expects.
const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
};

export const EventsAdminPage = () => {
  const { notify } = useToast();
  const { data, loading, error, reload } = useResource<SchoolEvent>('/events', 'events');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SchoolEvent | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (ev: SchoolEvent) => {
    setEditing(ev);
    setForm({
      title: ev.title, description: ev.description || '', category: ev.category,
      start_date: toLocalInput(ev.start_date), location: ev.location || '',
    });
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || null,
        category: form.category,
        start_date: new Date(form.start_date).toISOString(),
        location: form.location || null,
        all_day: false,
      };
      if (editing) await api.put(`/events/${editing.id}`, payload);
      else await api.post('/events', payload);
      notify(editing ? 'Event updated.' : 'Event created.', 'success');
      setOpen(false);
      reload();
    } catch (err) { notify(apiError(err), 'error'); }
    finally { setSaving(false); }
  };

  const remove = async (ev: SchoolEvent) => {
    if (!confirm('Delete this event?')) return;
    try { await api.delete(`/events/${ev.id}`); notify('Event deleted.', 'success'); reload(); }
    catch (err) { notify(apiError(err), 'error'); }
  };

  return (
    <div>
      <PageHeader
        title="Events"
        subtitle="Manage the school calendar."
        action={<button type="button" className="btn-primary text-sm" onClick={openCreate}>+ New Event</button>}
      />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No events scheduled.">
        <div className="space-y-3">
          {data.map((ev) => (
            <div key={ev.id} className="flex flex-wrap items-center gap-4 rounded-3xl border border-brand-100 bg-white p-4 shadow-card">
              <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xs font-extrabold text-white', EVENT_ACCENT[ev.category])}>
                {new Date(ev.start_date).toLocaleDateString('en-GB', { day: '2-digit' })}
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-brand-800">{ev.title}</div>
                <div className="text-xs font-semibold text-brand-400">
                  {formatDateTime(ev.start_date)} · {EVENT_LABEL[ev.category]}{ev.location ? ` · ${ev.location}` : ''}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={() => openEdit(ev)}>Edit</button>
                <button type="button" className="px-4 py-1.5 text-xs font-bold text-rose-500 hover:text-rose-700" onClick={() => remove(ev)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </ResourceState>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit event' : 'New event'}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="field-label" htmlFor="ev-title">Title</label>
            <input id="ev-title" className="field-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="ev-desc">Description</label>
            <textarea id="ev-desc" className="field-input min-h-20" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="ev-cat">Category</label>
              <select id="ev-cat" className="field-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{EVENT_LABEL[c]}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="ev-date">Date &amp; time</label>
              <input id="ev-date" type="datetime-local" className="field-input" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="ev-loc">Location</label>
            <input id="ev-loc" className="field-input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>
      </Modal>
    </div>
  );
};
