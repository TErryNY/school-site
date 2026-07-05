import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';

const PILLARS = [
  {
    icon: '💡',
    title: 'Our Philosophy',
    text: 'We believe every child learns best through play, curiosity and warm relationships. Learning is joyful, hands-on and tailored to each little one.',
  },
  {
    icon: '🎯',
    title: 'Our Mission',
    text: 'To provide a safe, nurturing and stimulating environment where children build strong foundations for lifelong learning and character.',
  },
  {
    icon: '🌈',
    title: 'Our Vision',
    text: 'To be Lusaka\'s most loved early-years school — raising confident, kind and creative children ready to thrive in a changing world.',
  },
];

const FEATURES = [
  { icon: '🛡️', title: 'Safety Standards', text: 'Secure gated campus, CCTV, controlled pick-up, first-aid trained staff and strict child-protection policies.' },
  { icon: '👩‍🏫', title: 'Qualified Teachers', text: 'Warm, ECE-certified educators with ongoing training and low child-to-teacher ratios for individual attention.' },
  { icon: '🏫', title: 'Classroom Environment', text: 'Bright, spacious, resource-rich rooms with cosy reading corners, art stations and safe learning materials.' },
  { icon: '🌳', title: 'Outdoor Exploration', text: 'Shaded play areas, a sandpit and gardens that invite discovery, movement and fresh-air fun.' },
  { icon: '🤝', title: 'Parent Partnership', text: 'Open communication, regular updates and a genuine partnership between home and school.' },
  { icon: '❤️', title: 'Emotional Development', text: 'We nurture kindness, resilience and confidence so every child feels seen, safe and valued.' },
];

export const About = () => (
  <Section
    id="about"
    eyebrow="About Us"
    title="A safe, nurturing place to grow"
    description="Totally Kids Preparatory School cares for children aged 1–5, blending academic excellence, creativity, emotional development and outdoor exploration."
    className="bg-brand-50/40"
  >
    <div className="grid gap-6 md:grid-cols-3">
      {PILLARS.map((p, i) => (
        <Reveal as="article" key={p.title} delay={i * 0.08}>
          <div className="card h-full p-7 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-sunny-100 text-3xl" aria-hidden="true">
              {p.icon}
            </div>
            <h3 className="mt-4 text-xl font-extrabold text-brand-800">{p.title}</h3>
            <p className="mt-2 text-brand-500">{p.text}</p>
          </div>
        </Reveal>
      ))}
    </div>

    <div className="mt-14">
      <Reveal className="mb-8 text-center">
        <h3 className="font-display text-2xl font-extrabold text-brand-800">Why choose Totally Kids?</h3>
      </Reveal>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Reveal as="article" key={f.title} delay={i * 0.05}>
            <div className="flex h-full items-start gap-4 rounded-3xl border border-brand-100 bg-white p-6 shadow-card">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-2xl" aria-hidden="true">
                {f.icon}
              </span>
              <div>
                <h4 className="text-lg font-extrabold text-brand-800">{f.title}</h4>
                <p className="mt-1 text-sm text-brand-500">{f.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </Section>
);
