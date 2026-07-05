import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import type { SchoolSettings } from '../../lib/types';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { cx } from '../../lib/utils';

const SLIDES = [
  { src: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1000&q=70', alt: 'Bright, welcoming classroom' },
  { src: 'https://images.unsplash.com/photo-1526634332515-d56c5fd16991?auto=format&fit=crop&w=1000&q=70', alt: 'Outdoor play area' },
  { src: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1000&q=70', alt: 'Story time with children' },
  { src: 'https://images.unsplash.com/photo-1499336315816-097655dcfbda?auto=format&fit=crop&w=1000&q=70', alt: 'Creative arts session' },
];

export const VirtualTour = () => {
  const [index, setIndex] = useState(0);
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/embed/aqz-KE-bpKQ');

  useEffect(() => {
    api.get<{ settings: SchoolSettings }>('/settings')
      .then((res) => { if (res.data.settings.tour?.videoUrl) setVideoUrl(res.data.settings.tour.videoUrl); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 4000);
    return () => clearInterval(id);
  }, []);

  return (
    <Section
      id="tour"
      eyebrow="Virtual School Tour"
      title="Take a look around"
      description="Explore our spaces through photos and a short film — then come and see us in person."
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <Reveal>
          <div className="relative overflow-hidden rounded-4xl border-4 border-white shadow-soft">
            {SLIDES.map((s, i) => (
              <img
                key={s.src}
                src={s.src}
                alt={s.alt}
                className={cx(
                  'h-72 w-full object-cover transition-opacity duration-700 sm:h-96',
                  i === index ? 'opacity-100' : 'absolute inset-0 opacity-0',
                )}
              />
            ))}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
              {SLIDES.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={cx('h-2.5 rounded-full transition-all', i === index ? 'w-7 bg-white' : 'w-2.5 bg-white/60')}
                  aria-label={`Show slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-4xl border-4 border-white shadow-soft">
            <div className="aspect-video">
              <iframe
                className="h-full w-full"
                src={videoUrl}
                title="Totally Kids promotional video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
          <a href="#book-visit" className="btn-primary mt-6 w-full">Book an In-Person Tour</a>
        </Reveal>
      </div>
    </Section>
  );
};
