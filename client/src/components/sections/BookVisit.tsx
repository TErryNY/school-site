import { useEffect, useState, type FormEvent } from 'react';
import { api, apiError } from '../../lib/api';
import type { Slot, BookingReason } from '../../lib/types';
import { cx } from '../../lib/utils';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { useToast } from '../../lib/toast';

const REASONS: Array<{ key: BookingReason; label: string; icon: string }> = [
  { key: 'tour', label: 'School Tour', icon: '🚶' },
  { key: 'admissions', label: 'Admissions', icon: '📝' },
  { key: 'meeting', label: 'Meeting', icon: '🤝' },
];

const todayStr = () => new Date().toISOString().slice(0, 10);

export const BookVisit = () => {
  const { notify } = useToast();
  const [reason, setReason] = useState<BookingReason>('tour');
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!date) return;
    setTime('');
    api.get<{ slots: Slot[] }>('/bookings/availability', { params: { date } })
      .then((res) => setSlots(res.data.slots))
      .catch(() => setSlots([]));
  }, [date]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!time) { notify('Please choose an available time slot.', 'error'); return; }
    setSubmitting(true);
    try {
      await api.post('/bookings', { parent_name: name, email, phone, reason, visit_date: date, visit_time: time, notes });
      setDone(true);
      notify('Your visit is booked! We look forward to seeing you.', 'success');
    } catch (err) {
      notify(apiError(err), 'error');
      // Refresh availability in case the slot was just taken.
      api.get<{ slots: Slot[] }>('/bookings/availability', { params: { date } }).then((r) => setSlots(r.data.slots)).catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section
      id="book-visit"
      eyebrow="Book a School Visit"
      title="Come and see us"
      description="Choose a date and time that suits you. We confirm each booking to avoid double-bookings."
      className="bg-brand-50/40"
    >
      <div className="mx-auto max-w-3xl">
        {done ? (
          <Reveal>
            <div className="card p-8 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl">📅</div>
              <h3 className="mt-4 font-display text-2xl font-extrabold text-brand-800">Visit booked!</h3>
              <p className="mt-2 text-brand-500">
                We&apos;ve reserved your slot on <strong>{date}</strong> at <strong>{time}</strong>. Our team will be in touch to confirm.
              </p>
              <button type="button" onClick={() => { setDone(false); setTime(''); }} className="btn-outline mt-6">
                Book another visit
              </button>
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <form onSubmit={submit} className="card grid gap-5 p-6 sm:p-8">
              <div>
                <span className="field-label">Reason for visit</span>
                <div className="grid grid-cols-3 gap-2">
                  {REASONS.map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => setReason(r.key)}
                      className={cx(
                        'flex flex-col items-center gap-1 rounded-2xl border-2 px-2 py-3 text-sm font-bold transition',
                        reason === r.key ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-brand-100 text-brand-500 hover:border-brand-300',
                      )}
                      aria-pressed={reason === r.key}
                    >
                      <span className="text-xl" aria-hidden="true">{r.icon}</span>
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="bk-date">Date</label>
                  <input id="bk-date" type="date" className="field-input" min={todayStr()} value={date}
                    onChange={(e) => setDate(e.target.value)} required />
                </div>
                <div>
                  <span className="field-label">Available time</span>
                  <div className="flex flex-wrap gap-2">
                    {slots.length === 0 && <span className="text-sm text-brand-400">Select a date to see slots.</span>}
                    {slots.map((s) => (
                      <button
                        key={s.time}
                        type="button"
                        disabled={!s.available}
                        onClick={() => setTime(s.time)}
                        className={cx(
                          'rounded-full px-4 py-2 text-sm font-bold transition',
                          !s.available && 'cursor-not-allowed bg-slate-100 text-slate-300 line-through',
                          s.available && time === s.time && 'bg-brand-500 text-white',
                          s.available && time !== s.time && 'bg-brand-50 text-brand-600 hover:bg-brand-100',
                        )}
                        aria-pressed={time === s.time}
                      >
                        {s.time}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-3">
                <div>
                  <label className="field-label" htmlFor="bk-name">Name</label>
                  <input id="bk-name" className="field-input" required value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label" htmlFor="bk-email">Email</label>
                  <input id="bk-email" type="email" className="field-input" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <label className="field-label" htmlFor="bk-phone">Phone</label>
                  <input id="bk-phone" type="tel" className="field-input" required value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="bk-notes">Notes (optional)</label>
                <textarea id="bk-notes" className="field-input min-h-20" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>

              <button type="submit" className="btn-primary w-full" disabled={submitting}>
                {submitting ? 'Booking…' : 'Confirm Booking'}
              </button>
            </form>
          </Reveal>
        )}
      </div>
    </Section>
  );
};
