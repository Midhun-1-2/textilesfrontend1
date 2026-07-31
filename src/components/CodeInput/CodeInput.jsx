import { useEffect, useRef } from 'react';
import './CodeInput.css';

function replayAnimation(el, className) {
  if (!el) return;
  el.classList.remove(className);
  // eslint-disable-next-line no-void
  void el.offsetWidth; // force reflow so the animation restarts on repeat triggers
  el.classList.add(className);
}

// Segmented digit entry used for both the 6-digit email OTP and the 4-digit
// MPIN. `secure` masks each box like a PIN pad instead of showing the digit.
// `status` ('default' | 'success' | 'error') tints the boxes for live match
// feedback. `shakeSignal` — pass a value that changes (e.g. an error
// message) to replay a shake, used when the server rejects a code/MPIN.
export default function CodeInput({
  length,
  value,
  onChange,
  secure = false,
  disabled = false,
  autoFocus = true,
  status = 'default',
  shakeSignal,
}) {
  const inputRefs = useRef([]);
  const containerRef = useRef(null);
  const isFirstShake = useRef(true);

  useEffect(() => {
    if (autoFocus) inputRefs.current[0]?.focus();
  }, [autoFocus]);

  useEffect(() => {
    if (isFirstShake.current) {
      isFirstShake.current = false;
      return;
    }
    if (shakeSignal) replayAnimation(containerRef.current, 'code-input-shake');
  }, [shakeSignal]);

  function setDigit(idx, digit) {
    const chars = value.split('');
    chars[idx] = digit;
    onChange(chars.join('').slice(0, length));
  }

  function handleChange(e, idx) {
    const digit = e.target.value.replace(/\D/g, '').slice(-1);
    setDigit(idx, digit || '');
    if (digit) {
      replayAnimation(inputRefs.current[idx], 'code-input-pop');
      if (idx < length - 1) inputRefs.current[idx + 1]?.focus();
    }
  }

  function handleKeyDown(e, idx) {
    if (e.key === 'Backspace' && !value[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) inputRefs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < length - 1) inputRefs.current[idx + 1]?.focus();
  }

  function handlePaste(e) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    onChange(pasted);
    pasted.split('').forEach((_, idx) => replayAnimation(inputRefs.current[idx], 'code-input-pop'));
    const nextIdx = Math.min(pasted.length, length - 1);
    requestAnimationFrame(() => inputRefs.current[nextIdx]?.focus());
  }

  return (
    <div
      ref={containerRef}
      className={`code-input code-input-${status}`}
      onPaste={handlePaste}
      role="group"
      aria-label={secure ? 'MPIN' : 'Verification code'}
    >
      {Array.from({ length }).map((_, idx) => (
        <input
          key={idx}
          ref={(el) => (inputRefs.current[idx] = el)}
          className="code-input-box"
          type={secure ? 'password' : 'text'}
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="one-time-code"
          maxLength={1}
          value={value[idx] || ''}
          disabled={disabled}
          onChange={(e) => handleChange(e, idx)}
          onKeyDown={(e) => handleKeyDown(e, idx)}
          aria-label={`Digit ${idx + 1}`}
        />
      ))}
    </div>
  );
}
