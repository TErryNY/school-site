import { motion } from 'framer-motion';
import { SCHOOL } from '../../lib/constants';

const IMAGES = [
  { src: 'https://images.unsplash.com/photo-1587616211892-f743fcca64f9?auto=format&fit=crop&w=500&q=70', alt: 'Child reading a picture book', cls: 'animate-float' },
  { src: 'https://images.unsplash.com/photo-1499336315816-097655dcfbda?auto=format&fit=crop&w=500&q=70', alt: 'Children painting and doing creative arts', cls: 'animate-float [animation-delay:1.2s]' },
  { src: 'https://images.unsplash.com/photo-1526634332515-d56c5fd16991?auto=format&fit=crop&w=500&q=70', alt: 'Children playing outdoors', cls: 'animate-float [animation-delay:0.6s]' },
  { src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=500&q=70', alt: 'Happy children learning in a bright classroom', cls: 'animate-float [animation-delay:1.8s]' },
];

const Stat = ({ value, label }: { value: string; label: string }) => (
  <div className="text-center">
    <div className="font-display text-2xl font-extrabold text-brand-700 sm:text-3xl">{value}</div>
    <div className="text-xs font-bold uppercase tracking-wider text-brand-400">{label}</div>
  </div>
);

export const Hero = () => (
  <section className="relative overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
    {/* Decorative pastel blobs */}
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sunny-200/60 blur-3xl" />
      <div className="absolute -right-16 top-40 h-80 w-80 rounded-full bg-brand-200/60 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-sunny-100 blur-3xl" />
    </div>

    <div className="container-page grid items-center gap-12 lg:grid-cols-2">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
      >
        <span className="section-eyebrow">Ibex Hill · Lusaka · Ages 1–5</span>
        <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight text-brand-800 text-balance sm:text-5xl lg:text-6xl">
          {SCHOOL.name}
        </h1>
        <p className="mt-5 max-w-xl text-lg font-semibold text-brand-600">
          {SCHOOL.tagline}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#admissions" className="btn-primary">Enroll Now</a>
          <a href="/fee-structure.html" target="_blank" rel="noreferrer" className="btn-accent">
            Download Fee Structure
          </a>
          <a href="#book-visit" className="btn-outline">Book School Tour</a>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-6 rounded-3xl border border-brand-100 bg-white/70 p-5 backdrop-blur sm:gap-10">
          <Stat value={SCHOOL.hours} label="School Hours" />
          <span className="hidden h-10 w-px bg-brand-100 sm:block" aria-hidden="true" />
          <Stat value={SCHOOL.ageGroups} label="Age Groups" />
          <span className="hidden h-10 w-px bg-brand-100 sm:block" aria-hidden="true" />
          <Stat value="Safe & Caring" label="Environment" />
        </div>
      </motion.div>

      <motion.div
        className="relative"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut', delay: 0.15 }}
      >
        <div className="grid grid-cols-2 gap-4">
          {IMAGES.map((img, i) => (
            <div
              key={img.src}
              className={`overflow-hidden rounded-4xl border-4 border-white shadow-soft ${img.cls} ${i % 2 ? 'mt-8' : ''}`}
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="eager"
                className="h-44 w-full object-cover sm:h-52"
              />
            </div>
          ))}
        </div>
        <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-5 py-3 shadow-soft">
          <span className="text-xl" aria-hidden="true">🌟</span>
          <span className="text-sm font-extrabold text-brand-700">Where learning feels like play</span>
        </div>
      </motion.div>
    </div>
  </section>
);
