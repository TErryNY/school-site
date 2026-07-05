import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { LEARNING_AREAS, SCHOOL } from '../../lib/constants';

export const Curriculum = () => (
  <Section
    id="curriculum"
    eyebrow="Curriculum"
    title="Learning that sparks curiosity"
    description="A balanced, play-based programme covering every area of early development."
  >
    <div className="mx-auto mb-10 grid max-w-2xl gap-4 sm:grid-cols-2">
      <Reveal>
        <div className="flex items-center gap-4 rounded-3xl bg-brand-500 p-6 text-white shadow-soft">
          <span className="text-4xl" aria-hidden="true">🕗</span>
          <div>
            <div className="text-sm font-bold uppercase tracking-wider text-brand-100">School Hours</div>
            <div className="font-display text-2xl font-extrabold">{SCHOOL.hours}</div>
          </div>
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <div className="flex items-center gap-4 rounded-3xl bg-sunny-400 p-6 text-brand-900 shadow-soft">
          <span className="text-4xl" aria-hidden="true">🎈</span>
          <div>
            <div className="text-sm font-bold uppercase tracking-wider text-brand-700">Age Groups</div>
            <div className="font-display text-2xl font-extrabold">{SCHOOL.ageGroups}</div>
          </div>
        </div>
      </Reveal>
    </div>

    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {LEARNING_AREAS.map((area, i) => (
        <Reveal as="article" key={area.title} delay={(i % 4) * 0.06}>
          <div className="group h-full rounded-3xl border border-brand-100 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:bg-brand-50/60">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-sunny-100 text-3xl transition group-hover:scale-110" aria-hidden="true">
              {area.icon}
            </span>
            <h3 className="mt-4 text-lg font-extrabold text-brand-800">{area.title}</h3>
            <p className="mt-1 text-sm text-brand-500">{area.description}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </Section>
);
