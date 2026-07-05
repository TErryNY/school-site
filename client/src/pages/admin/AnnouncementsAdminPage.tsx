import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { Announcement } from '../../lib/types';
import { PageHeader, ResourceState, StatusPill, useResource } from './shared';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../lib/toast';
import { formatDate, titleCase } from '../../lib/utils';
import { CATEGORY_BADGE, PRIORITY_BADGE } from '../../lib/constants';
import { cx } from '../../lib/utils';

const CATEGORIES = ['general', 'event', 'academic', 'urgent'] as const;
const PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
const STATUSES = ['draft', 'published', 'archived'] as const;

const emptyForm = {
  title: '', description: '', category: 'general', priority: 'normal', status: 'published',
  expiry_date: '',
};

export const AnnouncementsAdminPage = () => {
  const { notify } = useToast();
  const { data, loading, error, reload } = useResource<Announcement>('/announcements/admin', 'announcements');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setOpen(true); };
  const openEdit = (a: Announcement) => {
    setEditing(a);
    setForm({
      title: a.title, description: a.description, category: a.category, priority: a.priority,
      status: a.status, expiry_date: a.expiry_date ? a.expiry_date.slice(0, 10) : '',
    });
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        category: form.category,
        priority: form.priority,
        status: form.status,
        expiry_date: form.expiry_date ? new Date(form.expiry_date).toISOString() : null,
      };
      if (editing) {
        await api.put(`/announcements/${editing.id}`, payload);
        notify('Announcement updated.', 'success');
      } else {
        await api.post('/announcements', payload);
        notify('Announcement created.', 'success');
      }
      setOpen(false);
      reload();
    } catch (err) {
      notify(apiError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (a: Announcement, status: string) => {
    try {
      await api.patch(`/announcements/${a.id}/status`, { status });
      notify(`Announcement ${status}.`, 'success');
      reload();
    } catch (err) { notify(apiError(err), 'error'); }
  };

  const remove = async (a: Announcement) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await api.delete(`/announcements/${a.id}`);
      notify('Announcement deleted.', 'success');
      reload();
    } catch (err) { notify(apiError(err), 'error'); }
  };

  return (
    <div>
      <PageHeader
        title="Announcements"
        subtitle="Create, schedule and archive notices for the parent notice board."
        action={<button type="button" className="btn-primary text-sm" onClick={openCreate}>+ New Announcement</button>}
      />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No announcements yet.">
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((a) => (
            <div key={a.id} className="rounded-3xl border border-brand-100 bg-white p-5 shadow-card">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className={cx('chip', CATEGORY_BADGE[a.category])}>{titleCase(a.category)}</span>
                <span className={cx('chip', PRIORITY_BADGE[a.priority])}>{titleCase(a.priority)}</span>
                <StatusPill status={a.status} />
                {a.is_new && <span className="chip bg-emerald-500 text-white">New</span>}
              </div>
              <h3 className="text-lg font-extrabold text-brand-800">{a.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-brand-500">{a.description}</p>
              <div className="mt-2 text-xs font-semibold text-brand-400">
                Posted {formatDate(a.posted_at)}{a.expiry_date ? ` · expires ${formatDate(a.expiry_date)}` : ''}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={() => openEdit(a)}>Edit</button>
                {a.status !== 'published' && <button type="button" className="btn-ghost px-4 py-1.5 text-xs" onClick={() => setStatus(a, 'published')}>Publish</button>}
                {a.status !== 'archived' && <button type="button" className="btn-ghost px-4 py-1.5 text-xs" onClick={() => setStatus(a, 'archived')}>Archive</button>}
                <button type="button" className="px-4 py-1.5 text-xs font-bold text-rose-500 hover:text-rose-700" onClick={() => remove(a)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </ResourceState>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit announcement' : 'New announcement'}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="field-label" htmlFor="an-title">Title</label>
            <input id="an-title" className="field-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="an-desc">Description</label>
            <textarea id="an-desc" className="field-input min-h-24" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="an-cat">Category</label>
              <select id="an-cat" className="field-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="an-pri">Priority</label>
              <select id="an-pri" className="field-input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{titleCase(p)}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="an-status">Status</label>
              <select id="an-status" className="field-input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {STATUSES.map((s) => <option key={s} value={s}>{titleCase(s)}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="an-exp">Expiry date</label>
              <input id="an-exp" type="date" className="field-input" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} />
            </div>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </form>
      </Modal>
    </div>
  );
};
