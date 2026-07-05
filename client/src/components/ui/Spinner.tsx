import { cx } from '../../lib/utils';

export const Spinner = ({ className }: { className?: string }) => (
  <svg
    className={cx('animate-spin text-brand-500', className ?? 'h-6 w-6')}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
  </svg>
);

export const LoadingBlock = ({ label = 'Loading…' }: { label?: string }) => (
  <div className="flex items-center justify-center gap-3 py-16 text-brand-500">
    <Spinner />
    <span className="font-semibold">{label}</span>
  </div>
);
