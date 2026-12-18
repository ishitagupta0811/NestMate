// pages/Register.jsx: "/register?next=/somewhere"
import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { validateRegister, serverErrorsToObject } from '../utils/validators';
import Field from '../components/common/Field';
import usePageTitle from '../hooks/usePageTitle';

const FIELDS = [
  { name: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Mobile number', type: 'tel', autoComplete: 'tel', hint: '10 digits, used for WhatsApp' },
  { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 8 characters, with a letter and a number' },
];

export default function Register() {
  usePageTitle('Create account');
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get('next') || '/flats';

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={next} replace />;

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const formErrors = validateRegister(form);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate(next, { replace: true });
    } catch (err) {
      if (err.details) setErrors(serverErrorsToObject(err.details)); // show next to the fields
      if (err.code === 'EMAIL_TAKEN') setErrors({ email: err.message });
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page max-w-md">
      <div className="card p-8">
        <h1 className="font-display text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-ink/60">Free, and takes 30 seconds.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {FIELDS.map((f) => (
            <Field key={f.name} label={f.label} error={errors[f.name]} hint={f.hint}>
              <input name={f.name} type={f.type} autoComplete={f.autoComplete}
                className={`input ${errors[f.name] ? 'input-error' : ''}`}
                value={form[f.name]} onChange={update} />
            </Field>
          ))}
          <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          Already have an account?{' '}
          <Link to={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-primary">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
