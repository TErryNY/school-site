import type { ReactNode } from 'react';
import { Reveal } from './Reveal';
import { cx } from '../../lib/utils';

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  center?: boolean;
}

export const Section = ({ id, eyebrow, title, description, children, className, center = true }: SectionProps) => (
  <section id={id} className={cx('scroll-mt-24 py-16 sm:py-20', className)}>
    <div className="container-page">
      <Reveal className={cx('mb-10 max-w-3xl', center && 'mx-auto text-center')}>
        {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
        <h2 className="mt-4 font-display text-3xl font-extrabold text-brand-800 text-balance sm:text-4xl">{title}</h2>
        {description && <p className="mt-4 text-lg text-brand-500">{description}</p>}
      </Reveal>
      {children}
    </div>
  </section>
);
