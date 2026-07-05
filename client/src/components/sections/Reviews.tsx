import { useEffect, useState, type FormEvent } from 'react';
import { api, apiError } from '../../lib/api';
import type { Review } from '../../lib/types';
import { GRADE_OPTIONS } from '../../lib/constants';
import { formatDate, cx } from '../../lib/utils';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { StarRating } from '../ui/StarRating';
import { Modal } from '../ui/Modal';
import { useToast } from '../../lib/toast';

interface ReviewsResponse {
  reviews: Review[];
  stats: { total: number; average: number };
}

export const Reviews = () => {
  const { notify } = useToast();
  const [data, setData] = useState<ReviewsResponse>({ reviews: [], stats: { total: 0, average: 0 } });
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [grade, setGrade] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);

  const load = () => {
    api.get<ReviewsResponse>('/reviews').then((res) => setData(res.data)).catch(() => {});
  };
  useEffect(load, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('name', name);
      form.append('child_grade', grade);
      form.append('rating', String(rating));
      form.append('comment', comment);
      if (photo) form.append('photo', photo);
      await api.post('/reviews', form);
      notify('Thank you! Your review will appear once approved.', 'success');
      setOpen(false);
      setName(''); setGrade(''); setRating(5); setComment(''); setPhoto(null);
    } catch (err) {
      notify(apiError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const featured = data.reviews.filter((r) => r.is_featured);
  const display = (featured.length ? featured : data.reviews).slice(0, 6);

  return (
    <Section
      id="reviews"
      eyebrow="Parent Reviews"
      title="Loved by our families"
      description="Hear from the parents and guardians who trust us with their little ones."
    >
      <div className="mb-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
        <div className="flex items-center gap-4 rounded-3xl bg-sunny-100 px-8 py-5">
          <div className="text-center">
            <div className="font-display text-4xl font-extrabold text-brand-800">{data.stats.average.toFixed(1)}</div>
            <StarRating value={data.stats.average} size="sm" />
          </div>
          <div className="h-12 w-px bg-sunny-300" aria-hidden="true" />
          <div className="text-center">
            <div className="font-display text-4xl font-extrabold text-brand-800">{data.stats.total}</div>
            <div className="text-xs font-bold uppercase tracking-wider text-brand-500">Reviews</div>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary">
          Write a Review
        </button>
      </div>

      {display.length === 0 ? (
        <p className="text-center text-brand-500">Be the first to share your experience!</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {display.map((r, i) => (
            <Reveal as="article" key={r.id} delay={i * 0.05}>
              <figure className={cx('card h-full p-6', r.is_featured && 'ring-2 ring-sunny-300')}>
                <StarRating value={r.rating} size="sm" />
                <blockquote className="mt-3 text-brand-600">“{r.comment}”</blockquote>
                <figcaption className="mt-4 flex items-center gap-3 border-t border-brand-50 pt-4">
                  {r.photo_url ? (
                    <img src={r.photo_url} alt={r.name} className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-brand-100 font-extrabold text-brand-600">
                      {r.name.charAt(0)}
                    </span>
                  )}
                  <span>
                    <span className="block font-bold text-brand-800">{r.name}</span>
                    <span className="block text-xs text-brand-400">
                      {r.child_grade ? `${r.child_grade} · ` : ''}{formatDate(r.created_at)}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Share your experience">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="field-label" htmlFor="rev-name">Your name</label>
            <input id="rev-name" className="field-input" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="rev-grade">Child&apos;s grade</label>
            <select id="rev-grade" className="field-input" value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="">Select grade (optional)</option>
              {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <span className="field-label">Rating</span>
            <StarRating value={rating} onChange={setRating} size="lg" />
          </div>
          <div>
            <label className="field-label" htmlFor="rev-comment">Your review</label>
            <textarea id="rev-comment" className="field-input min-h-28" required minLength={4}
              value={comment} onChange={(e) => setComment(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="rev-photo">Photo (optional)</label>
            <input id="rev-photo" type="file" accept="image/*" className="field-input"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
          </div>
          <p className="text-xs text-brand-400">Reviews are published after approval by our team.</p>
          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? 'Submitting…' : 'Submit Review'}
          </button>
        </form>
      </Modal>
    </Section>
  );
};
