import { useState, type FormEvent } from 'react';
import { api, apiError } from '../../lib/api';
import { GRADE_OPTIONS, TERM_OPTIONS } from '../../lib/constants';
import { Section } from '../ui/Section';
import { Reveal } from '../ui/Reveal';
import { useToast } from '../../lib/toast';

const initial = {
  parent_name: '', phone: '', email: '',
  child_name: '', date_of_birth: '', age: '',
  preferred_grade: '', preferred_term: '',
  previous_school: '', medical_notes: '', emergency_contact: '',
};

export const Admissions = () => {
  const { notify } = useToast();
  const [form, setForm] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ application_number: string } | null>(null);

  const set = (key: keyof typeof initial) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        age: form.age ? Number(form.age) : null,
        date_of_birth: form.date_of_birth || null,
      };
      const res = await api.post<{ application: { application_number: string } }>('/applications', payload);
      setResult(res.data.application);
      setForm(initial);
      notify('Application submitted successfully!', 'success');
    } catch (err) {
      notify(apiError(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Section
      id="admissions"
      eyebrow="Admissions"
      title="Enroll your child today"
      description="Complete the form below and our admissions team will be in touch. You'll receive a unique application number instantly."
    >
      <div className="mx-auto max-w-3xl">
        {result ? (
          <Reveal>
            <div className="card p-8 text-center">
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl">✅</div>
              <h3 className="mt-4 font-display text-2xl font-extrabold text-brand-800">Application received!</h3>
              <p className="mt-2 text-brand-500">Please keep your application number safe for future reference.</p>
              <p className="mt-4 inline-block rounded-2xl bg-brand-50 px-6 py-3 font-display text-2xl font-extrabold tracking-wider text-brand-700">
                {result.application_number}
              </p>
              <div className="mt-6">
                <button type="button" onClick={() => setResult(null)} className="btn-outline">
                  Submit another application
                </button>
              </div>
            </div>
          </Reveal>
        ) : (
          <Reveal>
            <form onSubmit={submit} className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
              <div className="sm:col-span-2">
                <h3 className="font-display text-lg font-extrabold text-brand-700">Parent / Guardian</h3>
              </div>
              <Field label="Parent name" required value={form.parent_name} onChange={set('parent_name')} />
              <Field label="Phone" required type="tel" value={form.phone} onChange={set('phone')} />
              <Field label="Email" required type="email" value={form.email} onChange={set('email')} className="sm:col-span-2" />

              <div className="sm:col-span-2 mt-2">
                <h3 className="font-display text-lg font-extrabold text-brand-700">Child</h3>
              </div>
              <Field label="Child name" required value={form.child_name} onChange={set('child_name')} />
              <Field label="Date of birth" type="date" value={form.date_of_birth} onChange={set('date_of_birth')} />
              <Field label="Age" type="number" min={0} max={12} value={form.age} onChange={set('age')} />

              <div>
                <label className="field-label" htmlFor="ad-grade">Preferred grade</label>
                <select id="ad-grade" className="field-input" value={form.preferred_grade} onChange={set('preferred_grade')}>
                  <option value="">Select grade</option>
                  {GRADE_OPTIONS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="ad-term">Preferred term</label>
                <select id="ad-term" className="field-input" value={form.preferred_term} onChange={set('preferred_term')}>
                  <option value="">Select term</option>
                  {TERM_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <Field label="Previous school" value={form.previous_school} onChange={set('previous_school')} />
              <Field label="Emergency contact" value={form.emergency_contact} onChange={set('emergency_contact')} />

              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="ad-medical">Medical notes</label>
                <textarea id="ad-medical" className="field-input min-h-24" value={form.medical_notes} onChange={set('medical_notes')}
                  placeholder="Allergies, medication, or anything we should know." />
              </div>

              <div className="sm:col-span-2">
                <button type="submit" className="btn-primary w-full" disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit Application'}
                </button>
              </div>
            </form>
          </Reveal>
        )}
      </div>
    </Section>
  );
};

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}
const Field = ({ label, className, ...props }: FieldProps) => {
  const id = `ad-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>{label}{props.required && ' *'}</label>
      <input id={id} className="field-input" {...props} />
    </div>
  );
};
