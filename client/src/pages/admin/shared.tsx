import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { api, apiError } from '../../lib/api';
import { LoadingBlock } from '../../components/ui/Spinner';
import { cx } from '../../lib/utils';

export const PageHeader = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand-800 sm:text-3xl">{title}</h1>
      {subtitle && <p className="mt-1 text-brand-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const EmptyState = ({ message }: { message: string }) => (
  <div className="rounded-3xl border-2 border-dashed border-brand-100 bg-white py-16 text-center font-semibold text-brand-400">
    {message}
  </div>
);

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  reviewing: 'bg-brand-100 text-brand-700',
  approved: 'bg-emerald-100 text-emerald-700',
  confirmed: 'bg-emerald-100 text-emerald-700',
  completed: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
  cancelled: 'bg-rose-100 text-rose-700',
  waitlisted: 'bg-violet-100 text-violet-700',
  published: 'bg-emerald-100 text-emerald-700',
  draft: 'bg-slate-100 text-slate-600',
  archived: 'bg-slate-200 text-slate-600',
  new: 'bg-brand-100 text-brand-700',
  read: 'bg-slate-100 text-slate-600',
  replied: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-slate-200 text-slate-600',
};

export const StatusPill = ({ status }: { status: string }) => (
  <span className={cx('chip', STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-600')}>{status}</span>
);

export const FilterTabs = ({ options, value, onChange }: {
  options: Array<{ key: string; label: string }>;
  value: string;
  onChange: (key: string) => void;
}) => (
  <div className="mb-5 flex flex-wrap gap-2">
    {options.map((o) => (
      <button
        key={o.key}
        type="button"
        onClick={() => onChange(o.key)}
        className={cx(
          'rounded-full px-4 py-1.5 text-sm font-bold transition',
          value === o.key ? 'bg-brand-500 text-white' : 'bg-white text-brand-600 hover:bg-brand-100',
        )}
        aria-pressed={value === o.key}
      >
        {o.label}
      </button>
    ))}
  </div>
);

/** Fetch and cache a list resource from the API with a reload helper. */
export function useResource<T>(url: string, key: string, deps: unknown[] = []) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(() => {
    setLoading(true);
    api
      .get<Record<string, T[]>>(url)
      .then((res) => setData(res.data[key] ?? []))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(reload, deps);

  return { data, setData, loading, error, reload };
}

export const ResourceState = ({ loading, error, empty, emptyMessage, children }: {
  loading: boolean;
  error: string;
  empty: boolean;
  emptyMessage: string;
  children: ReactNode;
}) => {
  if (loading) return <LoadingBlock />;
  if (error) return <div className="rounded-2xl bg-rose-50 p-6 font-semibold text-rose-600">{error}</div>;
  if (empty) return <EmptyState message={emptyMessage} />;
  return <>{children}</>;
};

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <div className={cx('rounded-3xl border border-brand-100 bg-white p-5 shadow-card', className)}>{children}</div>
);
