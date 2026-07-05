import { Link } from 'react-router-dom';
import { SCHOOL } from '../../lib/constants';

export const Footer = () => (
  <footer className="mt-16 bg-brand-800 text-brand-50">
    <div className="container-page grid gap-10 py-14 md:grid-cols-4">
      <div className="md:col-span-2">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-2xl" aria-hidden="true">🧸</span>
          <span className="font-display text-xl font-extrabold">Totally Kids Preparatory School</span>
        </div>
        <p className="mt-4 max-w-md text-sm text-brand-100">{SCHOOL.tagline}</p>
        <p className="mt-4 text-sm text-brand-200">School Hours: {SCHOOL.hours} · Ages {SCHOOL.ageGroups}</p>
      </div>

      <div>
        <h4 className="mb-3 font-bold uppercase tracking-wider text-sunny-300">Explore</h4>
        <ul className="space-y-2 text-sm">
          <li><a className="hover:text-sunny-200" href="#about">About Us</a></li>
          <li><a className="hover:text-sunny-200" href="#curriculum">Curriculum</a></li>
          <li><a className="hover:text-sunny-200" href="#admissions">Admissions</a></li>
          <li><a className="hover:text-sunny-200" href="#tour">Virtual Tour</a></li>
          <li><Link className="hover:text-sunny-200" to="/admin">Admin Portal</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="mb-3 font-bold uppercase tracking-wider text-sunny-300">Contact</h4>
        <address className="space-y-2 text-sm not-italic text-brand-100">
          <p>{SCHOOL.address}</p>
          <p><a className="hover:text-sunny-200" href={`tel:${SCHOOL.phone}`}>{SCHOOL.phone}</a></p>
          <p><a className="hover:text-sunny-200" href={`mailto:${SCHOOL.email}`}>{SCHOOL.email}</a></p>
        </address>
      </div>
    </div>
    <div className="border-t border-white/10">
      <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-brand-200 sm:flex-row">
        <p>© {new Date().getFullYear()} Totally Kids Preparatory School. All rights reserved.</p>
        <p>Made with care in Lusaka, Zambia.</p>
      </div>
    </div>
  </footer>
);
