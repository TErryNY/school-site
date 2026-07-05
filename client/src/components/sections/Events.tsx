import { useEffect, useMemo, useState } from 'react';
import { api } from '../../lib/api';
import type { SchoolEvent } from '../../lib/types';
import { EVENT_ACCENT, EVENT_LABEL } from '../../lib/constants';
import { formatDate, formatDateTime, cx } from '../../lib/utils';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { Modal } from '../ui/Modal';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const Events = () => {
  const [events, setEvents] = useState<SchoolEvent[]>([]);
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState<SchoolEvent | null>(null);

  useEffect(() => {
    api
      .get<{ events: SchoolEvent[] }>('/events')
      .then((res) => setEvents(res.data.events))
      .catch(() => setEvents([]));
  }, []);

  const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
  const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0);
  // Days from Monday of the first week to Sunday of the last week.
  const leadingBlanks = (monthStart.getDay() + 6) % 7;
  const cells: Array<Date | null> = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: monthEnd.getDate() }, (_, i) => new Date(cursor.getFullYear(), cursor.getMonth(), i + 1)),
  ];

  const eventsByDay = useMemo(() => {
    const map = new Map<string, SchoolEvent[]>();
    for (const e of events) {
      const d = new Date(e.start_date);
      const key = d.toDateString();
      map.set(key, [...(map.get(key) ?? []), e]);
    }
    return map;
  }, [events]);

  const upcoming = useMemo(
    () =>
      [...events]
        .filter((e) => new Date(e.start_date) >= new Date(new Date().toDateString()))
        .sort((a, b) => +new Date(a.start_date) - +new Date(b.start_date))
        .slice(0, 5),
    [events],
  );

  const monthLabel = cursor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const today = new Date();

  return (
    <Section
      id="events"
      eyebrow="Upcoming Events"
      title="Our school calendar"
      description="Sports Day, Open Day, parents meetings, graduation and more — tap any event for details."
      className="bg-brand-50/40"
    >
      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <Reveal className="card p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-600 hover:bg-brand-100"
              aria-label="Previous month"
            >
              ‹
            </button>
            <h3 className="font-display text-xl font-extrabold text-brand-800">{monthLabel}</h3>
            <button
              type="button"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-600 hover:bg-brand-100"
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold uppercase text-brand-400">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((date, idx) => {
              if (!date) return <div key={`b-${idx}`} />;
              const dayEvents = eventsByDay.get(date.toDateString()) ?? [];
              const isToday = sameDay(date, today);
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  onClick={() => dayEvents[0] && setSelected(dayEvents[0])}
                  disabled={dayEvents.length === 0}
                  className={cx(
                    'relative flex aspect-square flex-col items-center justify-center rounded-2xl text-sm font-bold transition',
                    isToday ? 'bg-sunny-200 text-brand-800' : 'text-brand-600',
                    dayEvents.length > 0 ? 'cursor-pointer bg-brand-100 hover:bg-brand-200' : 'cursor-default',
                  )}
                  aria-label={dayEvents.length ? `${date.getDate()}: ${dayEvents.map((e) => e.title).join(', ')}` : `${date.getDate()}`}
                >
                  {date.getDate()}
                  {dayEvents.length > 0 && (
                    <span className={cx('mt-0.5 h-1.5 w-1.5 rounded-full', EVENT_ACCENT[dayEvents[0].category])} aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="space-y-3">
          <h3 className="font-display text-lg font-extrabold text-brand-800">Next up</h3>
          {upcoming.length === 0 && <p className="text-brand-500">No upcoming events scheduled.</p>}
          {upcoming.map((e, i) => (
            <Reveal as="article" key={e.id} delay={i * 0.05}>
              <button
                type="button"
                onClick={() => setSelected(e)}
                className="flex w-full items-center gap-4 rounded-3xl border border-brand-100 bg-white p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
              >
                <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-xs font-extrabold uppercase text-white', EVENT_ACCENT[e.category])}>
                  {new Date(e.start_date).toLocaleDateString('en-GB', { day: '2-digit' })}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold text-brand-800">{e.title}</span>
                  <span className="block text-xs font-semibold text-brand-400">
                    {formatDate(e.start_date)} · {EVENT_LABEL[e.category]}
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected?.title}>
        {selected && (
          <div className="space-y-3">
            <span className={cx('chip text-white', EVENT_ACCENT[selected.category])}>
              {EVENT_LABEL[selected.category]}
            </span>
            <p className="text-brand-600">{selected.description || 'More details coming soon.'}</p>
            <dl className="grid grid-cols-1 gap-2 rounded-2xl bg-brand-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-bold text-brand-700">When</dt>
                <dd className="text-brand-500">{formatDateTime(selected.start_date)}</dd>
              </div>
              {selected.location && (
                <div>
                  <dt className="font-bold text-brand-700">Where</dt>
                  <dd className="text-brand-500">{selected.location}</dd>
                </div>
              )}
            </dl>
            <a href="#book-visit" onClick={() => setSelected(null)} className="btn-primary w-full">
              Book a related visit
            </a>
          </div>
        )}
      </Modal>
    </Section>
  );
};
