import { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { cx } from '../../lib/utils';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/applications', label: 'Applications', icon: '📝' },
  { to: '/admin/announcements', label: 'Announcements', icon: '📣' },
  { to: '/admin/events', label: 'Events', icon: '📅' },
  { to: '/admin/gallery', label: 'Gallery', icon: '🖼️' },
  { to: '/admin/reviews', label: 'Reviews', icon: '⭐' },
  { to: '/admin/parents', label: 'Parents', icon: '👨‍👩‍👧' },
  { to: '/admin/bookings', label: 'Bookings', icon: '📆' },
  { to: '/admin/enquiries', label: 'Enquiries', icon: '✉️' },
];

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const Sidebar = (
    <div className="flex h-full flex-col">
      <Link to="/admin" className="flex items-center gap-3 px-6 py-6">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-500 text-2xl">🧸</span>
        <span className="font-display text-lg font-extrabold text-brand-800">Totally Kids</span>
      </Link>
      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              cx(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition',
                isActive ? 'bg-brand-500 text-white shadow-soft' : 'text-brand-600 hover:bg-brand-50',
              )
            }
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-brand-100 p-4">
        <div className="mb-3 px-2">
          <div className="truncate text-sm font-bold text-brand-800">{user?.name}</div>
          <div className="truncate text-xs text-brand-400">{user?.email}</div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link to="/" className="btn-ghost text-xs">View site</Link>
          <button type="button" onClick={handleLogout} className="btn-outline text-xs">Sign out</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-50/60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-brand-100 bg-white lg:block">
        {Sidebar}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-brand-100 bg-white px-4 py-3 lg:hidden">
        <Link to="/admin" className="flex items-center gap-2 font-display font-extrabold text-brand-800">
          <span className="text-xl">🧸</span> Totally Kids
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-600"
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          ☰
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-brand-900/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 bg-white shadow-soft">{Sidebar}</div>
        </div>
      )}

      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
