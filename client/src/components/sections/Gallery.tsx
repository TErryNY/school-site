import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import type { GalleryImage } from '../../lib/types';
import { GALLERY_TABS } from '../../lib/constants';
import { cx } from '../../lib/utils';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { Modal } from '../ui/Modal';

export const Gallery = () => {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [tab, setTab] = useState('all');
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  useEffect(() => {
    api.get<{ images: GalleryImage[] }>('/gallery').then((res) => setImages(res.data.images)).catch(() => {});
  }, []);

  const filtered = useMemo(
    () => (tab === 'all' ? images : images.filter((i) => i.category === tab)),
    [images, tab],
  );

  return (
    <Section
      id="gallery"
      eyebrow="Gallery"
      title="Moments from our days"
      description="A peek into classrooms, outdoor play, learning activities, sports, events and graduation."
      className="bg-brand-50/40"
    >
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {GALLERY_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cx(
              'rounded-full px-4 py-2 text-sm font-bold transition',
              tab === t.key ? 'bg-brand-500 text-white shadow-soft' : 'bg-white text-brand-600 hover:bg-brand-100',
            )}
            aria-pressed={tab === t.key}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-brand-500">No photos in this category yet.</p>
      ) : (
        <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 [&>*]:mb-4">
          {filtered.map((img, i) => (
            <Reveal key={img.id} delay={(i % 6) * 0.04}>
              <button
                type="button"
                onClick={() => setLightbox(img)}
                className="group block w-full overflow-hidden rounded-3xl border-4 border-white shadow-card focus-visible:ring-4"
              >
                <img
                  src={img.image_url}
                  alt={img.title || 'School gallery photo'}
                  loading="lazy"
                  className="w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </button>
            </Reveal>
          ))}
        </div>
      )}

      <Modal open={!!lightbox} onClose={() => setLightbox(null)} title={lightbox?.title || 'Photo'} maxWidth="max-w-3xl">
        {lightbox && (
          <div>
            <img src={lightbox.image_url} alt={lightbox.title || 'School gallery photo'} className="w-full rounded-2xl object-contain" />
            {lightbox.caption && <p className="mt-3 text-center text-brand-500">{lightbox.caption}</p>}
          </div>
        )}
      </Modal>
    </Section>
  );
};
