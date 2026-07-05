import { useState } from 'react';
import { api, apiError } from '../../lib/api';
import type { GalleryImage } from '../../lib/types';
import { PageHeader, ResourceState, useResource } from './shared';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../lib/toast';
import { titleCase } from '../../lib/utils';

const CATEGORIES = ['classrooms', 'outdoor-play', 'graduation', 'learning-activities', 'sports', 'events'] as const;

export const GalleryAdminPage = () => {
  const { notify } = useToast();
  const { data, loading, error, reload } = useResource<GalleryImage>('/gallery', 'images');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<string>('classrooms');
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file && !imageUrl) { notify('Please choose a file or paste an image URL.', 'error'); return; }
    setSaving(true);
    try {
      const form = new FormData();
      form.append('category', category);
      if (title) form.append('title', title);
      if (caption) form.append('caption', caption);
      if (file) form.append('image', file);
      else form.append('image_url', imageUrl);
      await api.post('/gallery', form);
      notify('Image added to gallery.', 'success');
      setOpen(false);
      setTitle(''); setCaption(''); setFile(null); setImageUrl('');
      reload();
    } catch (err) { notify(apiError(err), 'error'); }
    finally { setSaving(false); }
  };

  const remove = async (img: GalleryImage) => {
    if (!confirm('Remove this image?')) return;
    try { await api.delete(`/gallery/${img.id}`); notify('Image removed.', 'success'); reload(); }
    catch (err) { notify(apiError(err), 'error'); }
  };

  return (
    <div>
      <PageHeader
        title="Gallery"
        subtitle="Upload and manage photos shown on the website."
        action={<button type="button" className="btn-primary text-sm" onClick={() => setOpen(true)}>+ Add Image</button>}
      />

      <ResourceState loading={loading} error={error} empty={data.length === 0} emptyMessage="No images yet.">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {data.map((img) => (
            <div key={img.id} className="group relative overflow-hidden rounded-3xl border border-brand-100 bg-white shadow-card">
              <img src={img.image_url} alt={img.title || 'Gallery image'} className="h-40 w-full object-cover" loading="lazy" />
              <div className="p-3">
                <div className="truncate text-sm font-bold text-brand-700">{img.title || 'Untitled'}</div>
                <div className="text-xs text-brand-400">{titleCase(img.category)}</div>
              </div>
              <button
                type="button"
                onClick={() => remove(img)}
                className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-xs font-bold text-rose-500 opacity-0 shadow transition group-hover:opacity-100"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </ResourceState>

      <Modal open={open} onClose={() => setOpen(false)} title="Add gallery image">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="field-label" htmlFor="gl-cat">Category</label>
            <select id="gl-cat" className="field-input" value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{titleCase(c)}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="gl-title">Title</label>
            <input id="gl-title" className="field-input" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="gl-caption">Caption</label>
            <input id="gl-caption" className="field-input" value={caption} onChange={(e) => setCaption(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="gl-file">Upload image</label>
            <input id="gl-file" type="file" accept="image/*" className="field-input" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <div className="text-center text-xs font-bold uppercase text-brand-300">or</div>
          <div>
            <label className="field-label" htmlFor="gl-url">Image URL</label>
            <input id="gl-url" type="url" className="field-input" placeholder="https://…" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Uploading…' : 'Add Image'}</button>
        </form>
      </Modal>
    </div>
  );
};
