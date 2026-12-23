import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/bff';
import { GraphQLError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';
import { useToast } from '../components/Toast';
import { EMAIL_REGEX } from '../utils/validation';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const { notify } = useToast();
  const [form, setForm] = useState({ username: '', email: '', phone: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const redirectTimer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(redirectTimer.current), []);

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!EMAIL_REGEX.test(form.email)) {
      notify('Please enter a valid email address.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const created = await register(form);
      signIn({ username: created.username, email: created.email });
      setSuccess(true);
      redirectTimer.current = window.setTimeout(() => navigate('/home'), 2500);
    } catch (err) {
      console.error('Error:', err);
      notify(
        err instanceof GraphQLError && err.code === 'CONFLICT'
          ? 'That email is already registered. Try logging in.'
          : 'Failed to sign up. Please try again.',
        'error',
      );
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title={success ? "You're in!" : "Let's get you started"}
      subtitle={success ? 'Taking you to your dashboard…' : 'Create your account in under a minute.'}
      footer={
        <>
          Already registered? <Link to="/login">Log in</Link>
        </>
      }
    >
      {success ? (
        <div className="auth-success">
          <svg className="checkmark" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="30" />
            <path d="M18 33 L28 43 L47 22" />
          </svg>
          <p>Signed up successfully!</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Field
            id="username"
            label="Username"
            autoComplete="username"
            value={form.username}
            onChange={update('username')}
            required
          />
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            required
          />
          <Field
            id="phone"
            label="Phone number"
            type="tel"
            autoComplete="tel"
            pattern="^\d{10}$"
            title="Enter a 10 digit phone number"
            value={form.phone}
            onChange={update('phone')}
            required
          />
          <Field
            id="password"
            label="Password"
            type="password"
            autoComplete="new-password"
            pattern="(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}"
            title="At least 8 characters with an upper-case letter, a lower-case letter and a digit"
            value={form.password}
            onChange={update('password')}
            required
          />
          <p className="field-hint">8+ characters with upper-case, lower-case and a digit.</p>
          <button type="submit" className="btn btn-block" disabled={submitting}>
            {submitting ? <span className="spinner"></span> : <i className="fas fa-user-plus"></i>}
            {submitting ? 'Creating account…' : 'Sign up'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
