import { useState, type FormEvent } from 'react';
import { api, apiError } from '../../lib/api';
import { SCHOOL } from '../../lib/constants';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { useToast } from '../../lib/toast';

const InfoRow = ({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) => (
  <div className="flex items-start gap-4">
    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-100 text-2xl" aria-hidden="true">{icon}</span>
    <div>
      <div className="text-sm font-bold uppercase tracking-wider text-brand-400">{label}</div>
      <div className="font-semibold text-brand-700">{children}</div>
    </div>
  </div>
);

export const Contact = () => {
  const { notify } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/enquiries', form);
      notify('Message sent! We will be in touch soon.', 'success');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      notify(apiError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(SCHOOL.mapsQuery)}&output=embed`;

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title="We'd love to hear from you"
      description="Reach out with any questions — our friendly team is always happy to help."
    >
      <div className="grid gap-8 lg:grid-cols-2">
        <Reveal>
          <div className="space-y-6">
            <InfoRow icon="📍" label="Address">
              Ibex Hill<br />Near American Embassy<br />Lusaka, Zambia
            </InfoRow>
            <InfoRow icon="📞" label="Phone">
              <a href={`tel:${SCHOOL.phone}`} className="hover:text-brand-500">{SCHOOL.phone}</a>
            </InfoRow>
            <InfoRow icon="✉️" label="Email">
              <a href={`mailto:${SCHOOL.email}`} className="hover:text-brand-500">{SCHOOL.email}</a>
            </InfoRow>
            <InfoRow icon="🕗" label="School Hours">{SCHOOL.hours}</InfoRow>

            <div className="overflow-hidden rounded-3xl border-4 border-white shadow-card">
              <iframe
                title="Totally Kids Preparatory School location map"
                src={mapSrc}
                className="h-64 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <form onSubmit={submit} className="card grid gap-4 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="ct-name">Name</label>
                <input id="ct-name" className="field-input" required value={form.name} onChange={set('name')} />
              </div>
              <div>
                <label className="field-label" htmlFor="ct-phone">Phone</label>
                <input id="ct-phone" type="tel" className="field-input" value={form.phone} onChange={set('phone')} />
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="ct-email">Email</label>
              <input id="ct-email" type="email" className="field-input" required value={form.email} onChange={set('email')} />
            </div>
            <div>
              <label className="field-label" htmlFor="ct-subject">Subject</label>
              <input id="ct-subject" className="field-input" value={form.subject} onChange={set('subject')} />
            </div>
            <div>
              <label className="field-label" htmlFor="ct-message">Message</label>
              <textarea id="ct-message" className="field-input min-h-32" required value={form.message} onChange={set('message')} />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </Reveal>
      </div>
    </Section>
  );
};
