// pages/Login.jsx: "/login?next=/somewhere" : after login, go back to "next".
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { validateLogin } from '../utils/validators';
import Field from '../components/common/Field';
import usePageTitle from '../hooks/usePageTitle';

export default function Login() {
  usePageTitle('Sign in');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || '/flats';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Already logged in? No need to see this page.
  if (user) return <Navigate to={next} replace />;

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const formErrors = validateLogin(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate(next, { replace: true });
    } catch (err) {
      toast.error(err.message); // e.g. "Email or password is incorrect"
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page max-w-md">
      <div className="card p-8">
        <h1 className="font-display text-2xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-ink/60">Sign in to contact owners and post your flat.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <Field label="Email" error={errors.email}>
            <input name="email" type="email" className={`input ${errors.email ? 'input-error' : ''}`}
              value={form.email} onChange={update} autoComplete="email" />
          </Field>
          <Field label="Password" error={errors.password}>
            <input name="password" type="password" className={`input ${errors.password ? 'input-error' : ''}`}
              value={form.password} onChange={update} autoComplete="current-password" />
          </Field>
          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          New to NestMate?{' '}
          <Link to={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-primary">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
