import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import type { Announcement, AnnouncementCategory } from '../../lib/types';
import { ANNOUNCEMENT_FILTERS, CATEGORY_BADGE, PRIORITY_BADGE } from '../../lib/constants';
import { formatDate, relativeTime, titleCase, cx } from '../../lib/utils';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { LoadingBlock } from '../ui/Spinner';

export const Announcements = () => {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AnnouncementCategory | 'all'>('all');

  useEffect(() => {
    api
      .get<{ announcements: Announcement[] }>('/announcements')
      .then((res) => setItems(res.data.announcements))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter((a) => a.category === filter)),
    [items, filter],
  );

  return (
    <Section
      id="announcements"
      eyebrow="Parent Notice Board"
      title="Announcements & Updates"
      description="Stay informed with the latest school news — no login required."
    >
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {ANNOUNCEMENT_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={cx(
              'rounded-full px-4 py-2 text-sm font-bold transition',
              filter === f.key
                ? 'bg-brand-500 text-white shadow-soft'
                : 'bg-brand-50 text-brand-600 hover:bg-brand-100',
            )}
            aria-pressed={filter === f.key}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingBlock label="Loading announcements…" />
      ) : filtered.length === 0 ? (
        <p className="rounded-3xl bg-brand-50 py-12 text-center font-semibold text-brand-500">
          No announcements in this category right now.
        </p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a, i) => (
            <Reveal as="article" key={a.id} delay={i * 0.05}>
              <div
                className={cx(
                  'card h-full p-6 transition hover:-translate-y-1 hover:shadow-soft',
                  a.priority === 'urgent' && 'ring-2 ring-rose-300',
                )}
              >
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className={cx('chip', CATEGORY_BADGE[a.category])}>{titleCase(a.category)}</span>
                  <span className={cx('chip', PRIORITY_BADGE[a.priority])}>{titleCase(a.priority)}</span>
                  {a.is_new && (
                    <span className="chip bg-emerald-500 text-white">✨ New</span>
                  )}
                </div>
                <h3 className="text-lg font-extrabold text-brand-800">{a.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-500">{a.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-brand-50 pt-3 text-xs font-semibold text-brand-400">
                  <span>Posted {relativeTime(a.posted_at)}</span>
                  {a.expiry_date && <span>Until {formatDate(a.expiry_date)}</span>}
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </Section>
  );
};
