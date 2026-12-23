import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/bff';
import { GraphQLError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import AuthShell from '../components/AuthShell';
import Field from '../components/Field';
import ForgotPasswordModal from '../components/ForgotPasswordModal';

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);

  useEffect(() => () => document.body.classList.remove('fade-out'), []);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await login({ email, password });
      signIn({ username: result.username, email });
      document.body.classList.add('fade-out');
      setTimeout(() => navigate('/home'), 450);
    } catch (err) {
      console.error('Error:', err);
      setError(
        err instanceof GraphQLError && err.code === 'UNAUTHENTICATED'
          ? 'Email or password is incorrect.'
          : 'Unable to log in. Please try again.',
      );
      setShakeKey((k) => k + 1);
      setSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in with the details you used when you registered."
      footer={
        <>
          Don't have an account? <Link to="/signup">Create one</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          required
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError('');
          }}
          required
        />
        <div className="auth-row">
          <button type="button" className="link" onClick={() => setShowRecovery(true)}>
            Forgot password?
          </button>
        </div>
        <p key={shakeKey} className={`form-error ${error ? 'shake' : ''}`} role="alert">
          {error}
        </p>
        <button type="submit" className="btn btn-block" disabled={submitting}>
          {submitting ? <span className="spinner"></span> : <i className="fas fa-sign-in-alt"></i>}
          {submitting ? 'Signing in…' : 'Log in'}
        </button>
      </form>
      {showRecovery && <ForgotPasswordModal onClose={() => setShowRecovery(false)} />}
    </AuthShell>
  );
}
