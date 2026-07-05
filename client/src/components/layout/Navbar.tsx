import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cx } from '../../lib/utils';

const LINKS = [
  { href: '#about', label: 'About' },
  { href: '#curriculum', label: 'Curriculum' },
  { href: '#announcements', label: 'Notice Board' },
  { href: '#events', label: 'Events' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#contact', label: 'Contact' },
];

const Logo = () => (
  <a href="#top" className="flex items-center gap-3" aria-label="Totally Kids Preparatory School home">
    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500 text-2xl shadow-soft" aria-hidden="true">
      🧸
    </span>
    <span className="leading-tight">
      <span className="block font-display text-lg font-extrabold text-brand-700">Totally Kids</span>
      <span className="block text-xs font-bold uppercase tracking-widest text-brand-400">Preparatory School</span>
    </span>
  </a>
);

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled ? 'bg-white/90 shadow-card backdrop-blur-md' : 'bg-transparent',
      )}
    >
      <nav className="container-page flex items-center justify-between py-3" aria-label="Primary">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-2 text-sm font-bold text-brand-700 transition hover:bg-brand-50 hover:text-brand-600"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <Link to="/admin" className="btn-ghost text-sm">Admin</Link>
          <a href="#admissions" className="btn-primary text-sm">Enroll Now</a>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-50 text-brand-600 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Toggle navigation menu"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2.4}>
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="container-page pb-4 lg:hidden">
          <div className="card grid gap-1 p-3">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-4 py-3 text-base font-bold text-brand-700 transition hover:bg-brand-50"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link to="/admin" onClick={() => setOpen(false)} className="btn-outline text-sm">Admin</Link>
              <a href="#admissions" onClick={() => setOpen(false)} className="btn-primary text-sm">Enroll Now</a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
