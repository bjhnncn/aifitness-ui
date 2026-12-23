import { useState, type FormEvent } from 'react';
import { resetPassword } from '../api/bff';
import { EMAIL_REGEX } from '../utils/validation';
import Field from './Field';
import { useToast } from './Toast';

export default function ForgotPasswordModal({ onClose }: { onClose: () => void }) {
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!EMAIL_REGEX.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword({ email, newPassword });
      notify('Password updated successfully!', 'success');
      onClose();
    } catch (err) {
      console.error('Error:', err);
      setError('Error updating password.');
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Recover password"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form className="modal-card" onSubmit={handleSubmit}>
        <button type="button" className="modal-close" aria-label="Close" onClick={onClose}>
          <i className="fas fa-times"></i>
        </button>
        <h2>Recover password</h2>
        <Field id="recoveryEmail" label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <Field id="newPassword" label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        <Field id="confirmPassword" label="Confirm new password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
        <p className="form-error" role="alert">
          {error}
        </p>
        <button type="submit" className="btn btn-block" disabled={submitting}>
          {submitting && <span className="spinner"></span>}
          Update password
        </button>
      </form>
    </div>
  );
}
