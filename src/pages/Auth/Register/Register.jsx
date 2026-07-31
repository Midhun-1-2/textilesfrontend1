import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CodeInput from '../../../components/CodeInput/CodeInput';
import {
  GlobeFieldIcon,
  HashFieldIcon,
  HomeFieldIcon,
  MailFieldIcon,
  MapPinFieldIcon,
  PhoneFieldIcon,
  UserFieldIcon,
} from '../../../components/icons';
import * as authApi from '../../../api/auth';
import { getAllCountries, getStatesForCountry } from '../../../data/locations';
import AuthVisual from '../AuthVisual';
import PasswordInput from '../PasswordInput';
import { resolveLocation } from '../resolveLocation';
import StepIndicator from '../StepIndicator';
import SuccessCheck from '../SuccessCheck';
import { useCountdown } from '../useCountdown';
import '../Auth.css';

const PHONE_REGEX = /^[6-9]\d{9}$/;

const STEPS = ['Details', 'Verify'];
const STEP_INDEX = { details: 0, otp: 1, success: 1 };

const countries = getAllCountries();

export default function Register() {
  const navigate = useNavigate();

  const [step, setStep] = useState('details'); // details | otp | success
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    houseNumber: '',
    address: '',
    city: '',
    pincode: '',
    countryIso: '',
    stateIso: '',
    latitude: null,
    longitude: null,
  });
  const [otpValue, setOtpValue] = useState('');

  const [locating, setLocating] = useState(false);
  const [locationHint, setLocationHint] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useCountdown();

  const states = useMemo(() => getStatesForCountry(form.countryIso), [form.countryIso]);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function handleCountryChange(iso) {
    setForm((f) => ({ ...f, countryIso: iso, stateIso: '' }));
  }

  function handleUseLocation() {
    setError('');
    if (!navigator.geolocation) {
      setError("Geolocation isn't supported by your browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const resolved = await resolveLocation(latitude, longitude);
        setForm((f) => ({
          ...f,
          latitude,
          longitude,
          address: resolved?.street || f.address,
          city: resolved?.city || f.city,
          pincode: resolved?.pincode || f.pincode,
          houseNumber: resolved?.houseNumber || f.houseNumber,
          countryIso: resolved?.countryIsoCode || f.countryIso,
          stateIso: resolved?.stateIsoCode || f.stateIso,
        }));
        if (resolved?.matchedCountry) {
          setLocationHint(
            resolved.matchedState
              ? 'Address auto-filled from your location — double-check before continuing.'
              : 'Address auto-filled — please select your state, we couldn’t match it automatically.'
          );
        } else {
          setLocationHint('Location captured — fill in your address details below.');
        }
        setLocating(false);
      },
      () => {
        setError("Couldn't access your location. Please check permissions and try again.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleDetailsSubmit(e) {
    e.preventDefault();
    setError('');
    if (!PHONE_REGEX.test(form.phone)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Password and confirmation do not match.');
      return;
    }
    const country = countries.find((c) => c.isoCode === form.countryIso);
    const state = states.find((s) => s.isoCode === form.stateIso);
    if (!country || !state) {
      setError('Please select your country and state.');
      return;
    }
    setLoading(true);
    try {
      await authApi.register({
        name: form.name.trim(),
        phone_number: form.phone,
        email: form.email.trim(),
        password: form.password,
        confirm_password: form.confirmPassword,
        house_number: form.houseNumber.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: state.name,
        country: country.name,
        pincode: form.pincode.trim(),
        latitude: form.latitude,
        longitude: form.longitude,
      });
      setStep('otp');
      setResendSeconds(30);
    } catch (err) {
      setError(err.message);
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
      await authApi.verifyOtp({ phone_number: form.phone, otp: otpValue, purpose: 'register' });
      setStep('success');
      setTimeout(
        () => navigate('/login', { state: { flashMessage: 'Account created successfully! Please sign in to continue.' } }),
        1400
      );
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
      await authApi.resendOtp({ phone_number: form.phone, purpose: 'register' });
      setResendSeconds(30);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container auth-page">
      <div className="auth-card">
        <AuthVisual
          heading="Join the Niya Collections family"
          tagline="Create an account to track orders, save your favourite drapes, and check out faster."
        />

        <div className="auth-form-panel">
          {step !== 'success' && <StepIndicator steps={STEPS} activeIndex={STEP_INDEX[step]} />}

          {step === 'details' && (
            <div className="step-fade" key="details">
              <h1>Create your account</h1>
              <p className="auth-subtitle">A few details and you're in — we'll verify your email to keep your account secure.</p>

              {error && <div className="form-banner form-banner-error">{error}</div>}

              <form className="auth-form" onSubmit={handleDetailsSubmit}>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="reg-name">Full Name</label>
                    <div className="form-input-icon">
                      <UserFieldIcon />
                      <input
                        id="reg-name"
                        className="form-input"
                        type="text"
                        required
                        placeholder="Your full name"
                        value={form.name}
                        onChange={(e) => updateField('name', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="reg-phone">Mobile Number</label>
                    <div className="phone-input-group">
                      <span className="phone-input-prefix">
                        <PhoneFieldIcon />
                        +91
                      </span>
                      <input
                        id="reg-phone"
                        className="form-input"
                        type="tel"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={10}
                        required
                        placeholder="10-digit mobile number"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="reg-email">Email Address</label>
                  <div className="form-input-icon">
                    <MailFieldIcon />
                    <input
                      id="reg-email"
                      className="form-input"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="reg-password">Create Password</label>
                    <PasswordInput
                      id="reg-password"
                      value={form.password}
                      onChange={(v) => updateField('password', v)}
                      placeholder="At least 8 characters"
                      autoComplete="new-password"
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="reg-confirm-password">Confirm Password</label>
                    <PasswordInput
                      id="reg-confirm-password"
                      value={form.confirmPassword}
                      onChange={(v) => updateField('confirmPassword', v)}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <div className="address-section">
                  <div className="address-section-head">
                    <span className="eyebrow">Delivery Address</span>
                    <button type="button" className="location-btn" onClick={handleUseLocation} disabled={locating}>
                      <MapPinFieldIcon /> {locating ? 'Locating…' : 'Use my location'}
                    </button>
                  </div>
                  {locationHint && <p className="location-hint">{locationHint}</p>}

                  <div className="address-grid">
                    <div className="form-group full">
                      <label className="form-label" htmlFor="reg-house">Flat / House / Door No.</label>
                      <div className="form-input-icon">
                        <HomeFieldIcon />
                        <input
                          id="reg-house"
                          className="form-input"
                          type="text"
                          required
                          placeholder="e.g. TC 24/1234, Flat 3B"
                          value={form.houseNumber}
                          onChange={(e) => updateField('houseNumber', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group full">
                      <label className="form-label" htmlFor="reg-address">Street / Area</label>
                      <input
                        id="reg-address"
                        className="form-input"
                        type="text"
                        required
                        placeholder="Street, locality, landmark"
                        value={form.address}
                        onChange={(e) => updateField('address', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-city">City</label>
                      <input
                        id="reg-city"
                        className="form-input"
                        type="text"
                        required
                        placeholder="City"
                        value={form.city}
                        onChange={(e) => updateField('city', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-pincode">Pincode</label>
                      <div className="form-input-icon">
                        <HashFieldIcon />
                        <input
                          id="reg-pincode"
                          className="form-input"
                          type="text"
                          required
                          placeholder="Postal code"
                          value={form.pincode}
                          onChange={(e) => updateField('pincode', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-country">Country</label>
                      <div className="form-input-icon">
                        <GlobeFieldIcon />
                        <select
                          id="reg-country"
                          className="form-input form-select"
                          required
                          value={form.countryIso}
                          onChange={(e) => handleCountryChange(e.target.value)}
                        >
                          <option value="">Select country</option>
                          {countries.map((c) => (
                            <option key={c.isoCode} value={c.isoCode}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label" htmlFor="reg-state">State</label>
                      <select
                        id="reg-state"
                        className="form-input form-select"
                        required
                        disabled={!form.countryIso}
                        value={form.stateIso}
                        onChange={(e) => updateField('stateIso', e.target.value)}
                      >
                        <option value="">{form.countryIso ? 'Select state' : 'Select country first'}</option>
                        {states.map((s) => (
                          <option key={s.isoCode} value={s.isoCode}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Creating account…' : 'Create Account'}
                </button>
              </form>

              <p className="auth-switch">
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </div>
          )}

          {step === 'otp' && (
            <div className="step-fade" key="otp">
              <button type="button" className="step-back" onClick={() => setStep('details')}>
                ← Back
              </button>
              <h1>Verify your email</h1>
              <p className="otp-target">
                We've sent a 6-digit code to <strong>{form.email}</strong>
              </p>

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
                  {loading ? 'Verifying…' : 'Verify Email'}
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

          {step === 'success' && (
            <SuccessCheck title="Account created!" subtitle="Taking you to sign in…" />
          )}
        </div>
      </div>
    </div>
  );
}
