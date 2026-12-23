import { useState, type InputHTMLAttributes } from 'react';

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'placeholder'> {
  id: string;
  label: string;
  type?: string;
}

// Floating-label input. Password inputs get a show/hide toggle.
export default function Field({ id, label, type = 'text', ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="field">
      <input id={id} type={isPassword && visible ? 'text' : type} placeholder=" " {...rest} />
      <label htmlFor={id}>{label}</label>
      {isPassword && (
        <button
          type="button"
          className="toggle-visibility"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((v) => !v)}
        >
          <i className={`fas ${visible ? 'fa-eye-slash' : 'fa-eye'}`}></i>
        </button>
      )}
    </div>
  );
}
