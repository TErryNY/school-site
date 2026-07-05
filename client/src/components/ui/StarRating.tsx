import { cx } from '../../lib/utils';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-9 w-9' };

const Star = ({ filled, className }: { filled: boolean; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={filled ? 0 : 1.6} aria-hidden="true">
    <path d="M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 18.8 6.2 20.9l1.1-6.5L2.6 9.3l6.5-.9L12 2.5z" />
  </svg>
);

/** Read-only when no `onChange` is supplied, otherwise an interactive picker. */
export const StarRating = ({ value, onChange, size = 'md', className }: StarRatingProps) => {
  const interactive = typeof onChange === 'function';
  return (
    <div className={cx('inline-flex items-center gap-1 text-sunny-500', className)} role={interactive ? 'radiogroup' : 'img'} aria-label={`Rating: ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) =>
        interactive ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            className="transition-transform hover:scale-110 focus-visible:scale-110"
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
            aria-checked={value === star}
            role="radio"
          >
            <Star filled={star <= value} className={sizes[size]} />
          </button>
        ) : (
          <Star key={star} filled={star <= Math.round(value)} className={sizes[size]} />
        ),
      )}
    </div>
  );
};
