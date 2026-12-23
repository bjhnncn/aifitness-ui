import { useState, type FormEvent } from 'react';
import { sendContactMessage } from '../api/bff';
import Field from './Field';
import { useToast } from './Toast';

export default function ContactForm() {
  const { notify } = useToast();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      await sendContactMessage({ email, message });
      notify('Thanks! Your message has been sent.', 'success');
      setEmail('');
      setMessage('');
    } catch (err) {
      console.error('Error:', err);
      notify('Failed to send your message. Please try again.', 'error');
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field id="contactEmail" label="Your email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <div className="field">
        <textarea id="contactMessage" placeholder=" " value={message} onChange={(e) => setMessage(e.target.value)} required />
        <label htmlFor="contactMessage">Your message</label>
      </div>
      <button type="submit" className="btn" disabled={sending}>
        {sending ? <span className="spinner"></span> : <i className="fas fa-paper-plane"></i>}
        {sending ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
