import { useState } from 'react';
import { EyeIcon, EyeOffIcon, LockFieldIcon } from '../../components/icons';

export default function PasswordInput({ id, value, onChange, placeholder, autoComplete, autoFocus, minLength = 8 }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-input-icon password-input">
      <LockFieldIcon />
      <input
        id={id}
        className="form-input"
        type={visible ? 'text' : 'password'}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="password-toggle-btn"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        tabIndex={-1}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
