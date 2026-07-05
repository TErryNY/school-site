import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import { apiError } from '../../lib/api';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@totallykids.ac.zm');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(apiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-brand-500 to-brand-700 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-white/15 text-3xl">🧸</div>
          <h1 className="mt-4 font-display text-2xl font-extrabold">Totally Kids Admin</h1>
          <p className="text-brand-100">Sign in to manage the school portal</p>
        </div>

        <form onSubmit={submit} className="rounded-3xl bg-white p-8 shadow-soft">
          {error && (
            <p role="alert" className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600">
              {error}
            </p>
          )}
          <div className="mb-4">
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" type="email" className="field-input" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </div>
          <div className="mb-6">
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" type="password" className="field-input" required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
          <Link to="/" className="mt-4 block text-center text-sm font-semibold text-brand-500 hover:text-brand-600">
            ← Back to website
          </Link>
        </form>
      </div>
    </div>
  );
};
