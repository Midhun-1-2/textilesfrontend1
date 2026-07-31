import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CodeInput from '../../../components/CodeInput/CodeInput';
import { LockFieldIcon, PhoneFieldIcon } from '../../../components/icons';
import * as authApi from '../../../api/auth';
import { useAuth } from '../../../context/useAuth';
import AuthVisual from '../AuthVisual';
import PasswordInput from '../PasswordInput';
import StepIndicator from '../StepIndicator';
import SuccessCheck from '../SuccessCheck';
import { useCountdown } from '../useCountdown';
import '../Auth.css';

const PHONE_REGEX = /^[6-9]\d{9}$/;
const MPIN_REGEX = /^\d{4}$/;

const LONG_STEPS = ['Phone', 'Password', 'MPIN'];
const SHORT_STEPS = ['Phone', 'MPIN'];

export default function Login() {
  const navigate = useNavigate();
  const { completeAuth } = useAuth();

  const [step, setStep] = useState('phone'); // phone | otp | password | mpin-setup | mpin-entry | success
  const [flowLength, setFlowLength] = useState(null); // 'short' | 'long'
  const [isReset, setIsReset] = useState(false);
  const [phone, setPhone] = useState('');
  const [notRegistered, setNotRegistered] = useState(false);

  const [otpValue, setOtpValue] = useState('');
  const [password, setPassword] = useState('');
  const [mpinToken, setMpinToken] = useState('');

  const [mpinValue, setMpinValue] = useState('');
  const [confirmMpinValue, setConfirmMpinValue] = useState('');
  const [loginMpinValue, setLoginMpinValue] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useCountdown();

  const confirmStatus = confirmMpinValue.length < 4 ? 'default' : mpinValue === confirmMpinValue ? 'success' : 'error';
  const confirmMismatchSignal = confirmMpinValue.length === 4 && confirmStatus === 'error' ? confirmMpinValue : '';

  async function handlePhoneSubmit(e) {
    e.preventDefault();
    setError('');
    setNotRegistered(false);
    if (!PHONE_REGEX.test(phone)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.loginCheck(phone);
      if (res.status === 'mpin_required') {
        setFlowLength('short');
        setStep('mpin-entry');
      } else if (res.status === 'password_required') {
        setFlowLength('long');
        setStep('password');
      } else {
        // verify_required — an earlier registration attempt was never verified
        setFlowLength('long');
        setStep('otp');
        setResendSeconds(30);
      }
    } catch (err) {
      if (err.status === 404) {
        setNotRegistered(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();
    setError('');
    if (otpValue.length !== 6) {
      setError('Enter the 6-digit code sent to your email.');
      return;
    }
    setLoading(true);
    try {
      await authApi.verifyOtp({ phone_number: phone, otp: otpValue, purpose: 'register' });
      setStep('password');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (resendSeconds > 0) return;
    setError('');
    try {
      await authApi.resendOtp({ phone_number: phone, purpose: 'register' });
      setResendSeconds(30);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.loginPassword({ phone_number: phone, password });
      setMpinToken(res.token);
      setStep('mpin-setup');
    } catch (err) {
      setError(err.message);
      setPassword('');
    } finally {
      setLoading(false);
    }
  }

  async function handleSetMpin(e) {
    e.preventDefault();
    setError('');
    if (!MPIN_REGEX.test(mpinValue)) {
      setError('MPIN must be exactly 4 digits.');
      return;
    }
    if (mpinValue !== confirmMpinValue) {
      setError('MPIN and confirmation do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.setMpin({ token: mpinToken, mpin: mpinValue, confirm_mpin: confirmMpinValue });
      completeAuth(res);
      setStep('success');
      const firstName = res.user?.name?.split(' ')[0];
      setTimeout(
        () => navigate('/', { state: { flashMessage: `You're all set${firstName ? `, ${firstName}` : ''}! MPIN created successfully.` } }),
        1000
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleMpinEntrySubmit(e) {
    e.preventDefault();
    setError('');
    if (!MPIN_REGEX.test(loginMpinValue)) {
      setError('MPIN must be exactly 4 digits.');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.loginMpin({ phone_number: phone, mpin: loginMpinValue });
      completeAuth(res);
      setStep('success');
      const firstName = res.user?.name?.split(' ')[0];
      setTimeout(
        () => navigate('/', { state: { flashMessage: `Welcome back${firstName ? `, ${firstName}` : ''}!` } }),
        1000
      );
    } catch (err) {
      setError(err.message);
      setLoginMpinValue('');
    } finally {
      setLoading(false);
    }
  }

  function handleForgotMpin() {
    setError('');
    setIsReset(true);
    setFlowLength('long');
    setPassword('');
    setStep('password');
  }

  const stepIndex = { otp: 1, password: 1, 'mpin-setup': 2, 'mpin-entry': 1, success: flowLength === 'short' ? 1 : 2 }[step] ?? 0;

  return (
    <div className="container auth-page">
      <div className="auth-card">
        <AuthVisual
          heading="Welcome back to Niya Collections"
          tagline="Sign in with your phone number to pick up right where you left off."
        />

        <div className="auth-form-panel">
          {step !== 'phone' && step !== 'success' && (
            <StepIndicator steps={flowLength === 'short' ? SHORT_STEPS : LONG_STEPS} activeIndex={stepIndex} />
          )}

          {step === 'phone' && (
            <div className="step-fade" key="phone">
              <h1>Sign in</h1>
              <p className="auth-subtitle">Enter your registered mobile number to continue.</p>

              {error && <div className="form-banner form-banner-error">{error}</div>}
              {notRegistered && (
                <div className="form-banner form-banner-error">
                  No account found for this number. <Link to="/register">Create one</Link>?
                </div>
              )}

              <form className="auth-form" onSubmit={handlePhoneSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="login-phone">Mobile Number</label>
                  <div className="phone-input-group">
                    <span className="phone-input-prefix">
                      <PhoneFieldIcon />
                      +91
                    </span>
                    <input
                      id="login-phone"
                      className="form-input"
                      type="tel"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={10}
                      required
                      autoFocus
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Checking…' : 'Continue'}
                </button>
              </form>

              <p className="auth-switch">
                New to Niya Collections? <Link to="/register">Create an account</Link>
              </p>
            </div>
          )}

          {step === 'otp' && (
            <div className="step-fade" key="otp">
              <button type="button" className="step-back" onClick={() => setStep('phone')}>
                ← Back
              </button>
              <h1>Verify it's you</h1>
              <p className="otp-target">Let’s finish verifying your email before you sign in.</p>

              {error && <div className="form-banner form-banner-error">{error}</div>}

              <form className="auth-form" onSubmit={handleVerifyOtp}>
                <CodeInput
                  length={6}
                  value={otpValue}
                  onChange={(v) => {
                    setOtpValue(v);
                    setError('');
                  }}
                  status={error ? 'error' : 'default'}
                  shakeSignal={error}
                />
                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Verifying…' : 'Verify Code'}
                </button>
              </form>

              <p className="resend-row">
                Didn't get the code?{' '}
                <button type="button" className="resend-link" onClick={handleResend} disabled={resendSeconds > 0}>
                  {resendSeconds > 0 ? `Resend in ${resendSeconds}s` : 'Resend code'}
                </button>
              </p>
            </div>
          )}

          {step === 'password' && (
            <div className="step-fade" key="password">
              {!isReset && (
                <button type="button" className="step-back" onClick={() => setStep('phone')}>
                  ← Back
                </button>
              )}
              <h1>{isReset ? 'Confirm your password' : 'Enter your password'}</h1>
              <p className="otp-target">
                {isReset
                  ? 'Re-enter your password to reset your MPIN.'
                  : "First time signing in here — enter your password to continue."}
              </p>

              {error && <div className="form-banner form-banner-error">{error}</div>}

              <form className="auth-form" onSubmit={handlePasswordSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="login-password">Password</label>
                  <PasswordInput
                    id="login-password"
                    value={password}
                    onChange={setPassword}
                    placeholder="Your account password"
                    autoComplete="current-password"
                    autoFocus
                    minLength={1}
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Verifying…' : 'Continue'}
                </button>
              </form>
            </div>
          )}

          {step === 'mpin-setup' && (
            <div className="step-fade" key="mpin-setup">
              <h1>{isReset ? 'Set a new MPIN' : 'Set up your MPIN'}</h1>
              <p className="auth-subtitle">
                {isReset
                  ? 'Choose a new 4-digit MPIN for your account.'
                  : "Choose a 4-digit MPIN — you'll use it to sign in quickly next time."}
              </p>

              {error && <div className="form-banner form-banner-error">{error}</div>}

              <form className="auth-form" onSubmit={handleSetMpin}>
                <div className="form-group">
                  <label className="form-label">New MPIN</label>
                  <CodeInput length={4} value={mpinValue} onChange={setMpinValue} secure />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm MPIN</label>
                  <CodeInput
                    length={4}
                    value={confirmMpinValue}
                    onChange={setConfirmMpinValue}
                    secure
                    autoFocus={false}
                    status={confirmStatus}
                    shakeSignal={confirmMismatchSignal}
                  />
                  {confirmStatus === 'success' && <p className="mpin-match mpin-match-ok">✓ MPIN matched</p>}
                  {confirmStatus === 'error' && <p className="mpin-match mpin-match-bad">✕ MPIN does not match</p>}
                </div>
                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Saving…' : 'Set MPIN & Sign In'}
                </button>
              </form>
            </div>
          )}

          {step === 'mpin-entry' && (
            <div className="step-fade" key="mpin-entry">
              <button type="button" className="step-back" onClick={() => setStep('phone')}>
                ← Back
              </button>
              <h1>Enter your MPIN</h1>
              <p className="otp-target">
                Signing in as <strong>+91 {phone}</strong>
              </p>

              {error && <div className="form-banner form-banner-error">{error}</div>}

              <form className="auth-form" onSubmit={handleMpinEntrySubmit}>
                <CodeInput
                  length={4}
                  value={loginMpinValue}
                  onChange={(v) => {
                    setLoginMpinValue(v);
                    setError('');
                  }}
                  secure
                  status={error ? 'error' : 'default'}
                  shakeSignal={error}
                />
                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Signing in…' : 'Sign In'}
                </button>
              </form>

              <div className="auth-secondary-actions">
                <button type="button" className="forgot-mpin-link" onClick={handleForgotMpin} disabled={loading}>
                  <LockFieldIcon /> Forgot MPIN?
                </button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <SuccessCheck
              title={flowLength === 'short' ? 'Welcome back!' : "You're all set!"}
              subtitle="Taking you to Niya Collections…"
            />
          )}
        </div>
      </div>
    </div>
  );
}
