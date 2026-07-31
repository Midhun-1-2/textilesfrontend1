import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  GlobeFieldIcon,
  HashFieldIcon,
  HomeFieldIcon,
  MapPinFieldIcon,
  UserFieldIcon,
} from '../../components/icons';
import * as authApi from '../../api/auth';
import { useAuth } from '../../context/useAuth';
import { findCountryByName, findStateByName, getAllCountries, getStatesForCountry } from '../../data/locations';
import { resolveLocation } from '../Auth/resolveLocation';
import '../Auth/Auth.css';
import './Profile.css';

const countries = getAllCountries();

export default function Profile() {
  const { user, initializing, isAuthenticated, updateUser } = useAuth();

  const [form, setForm] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationHint, setLocationHint] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  function buildFormFromUser(u) {
    const country = findCountryByName(u.country);
    const state = country ? findStateByName(country.isoCode, u.state) : null;
    return {
      name: u.name || '',
      houseNumber: u.house_number || '',
      address: u.address || '',
      city: u.city || '',
      pincode: u.pincode || '',
      countryIso: country?.isoCode || '',
      stateIso: state?.isoCode || '',
      latitude: u.latitude ?? null,
      longitude: u.longitude ?? null,
    };
  }

  useEffect(() => {
    if (!user) return;
    setForm(buildFormFromUser(user));
  }, [user]);

  function handleEditClick() {
    setForm(buildFormFromUser(user));
    setError('');
    setSuccess('');
    setLocationHint('');
    setIsEditing(true);
  }

  function handleCancel() {
    setForm(buildFormFromUser(user));
    setError('');
    setLocationHint('');
    setIsEditing(false);
  }

  const states = useMemo(() => (form ? getStatesForCountry(form.countryIso) : []), [form?.countryIso]);

  if (!initializing && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!form) {
    return (
      <div className="container profile-page">
        <div className="profile-card">
          <p className="profile-subtitle">Loading your profile…</p>
        </div>
      </div>
    );
  }

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setSuccess('');
  }

  function handleCountryChange(iso) {
    setForm((f) => ({ ...f, countryIso: iso, stateIso: '' }));
    setSuccess('');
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
        setLocationHint(
          resolved?.matchedCountry
            ? 'Address auto-filled from your location — double-check before saving.'
            : 'Location captured — fill in your address details below.'
        );
        setLocating(false);
      },
      () => {
        setError("Couldn't access your location. Please check permissions and try again.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const country = countries.find((c) => c.isoCode === form.countryIso);
    const state = states.find((s) => s.isoCode === form.stateIso);
    if (!country || !state) {
      setError('Please select your country and state.');
      return;
    }
    setLoading(true);
    try {
      const updated = await authApi.updateProfile({
        name: form.name.trim(),
        house_number: form.houseNumber.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: state.name,
        country: country.name,
        pincode: form.pincode.trim(),
        latitude: form.latitude,
        longitude: form.longitude,
      });
      updateUser(updated);
      setSuccess('Profile updated successfully.');
      setIsEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container profile-page">
      <div className="profile-card">
        <h1>My Profile</h1>
        <p className="profile-subtitle">Keep your details up to date so orders reach you without a hitch.</p>

        <p className="profile-section-title">Account</p>
        <div className="profile-readonly-grid">
          <div className="profile-readonly-field">
            <label className="form-label">Mobile Number</label>
            <div className="profile-readonly-value">+91 {user.phone_number}</div>
          </div>
          <div className="profile-readonly-field">
            <label className="form-label">Email Address</label>
            <div className="profile-readonly-value">{user.email}</div>
          </div>
        </div>

        {error && <div className="form-banner form-banner-error">{error}</div>}
        {success && <div className="form-banner form-banner-success">{success}</div>}

        {!isEditing && (
          <>
            <p className="profile-section-title">Profile & Delivery Address</p>
            <div className="profile-readonly-grid">
              <div className="profile-readonly-field full">
                <label className="form-label">Full Name</label>
                <div className="profile-readonly-value">{user.name}</div>
              </div>
              <div className="profile-readonly-field full">
                <label className="form-label">Flat / House / Door No.</label>
                <div className="profile-readonly-value">{user.house_number}</div>
              </div>
              <div className="profile-readonly-field full">
                <label className="form-label">Street / Area</label>
                <div className="profile-readonly-value">{user.address}</div>
              </div>
              <div className="profile-readonly-field">
                <label className="form-label">City</label>
                <div className="profile-readonly-value">{user.city}</div>
              </div>
              <div className="profile-readonly-field">
                <label className="form-label">Pincode</label>
                <div className="profile-readonly-value">{user.pincode}</div>
              </div>
              <div className="profile-readonly-field">
                <label className="form-label">State</label>
                <div className="profile-readonly-value">{user.state}</div>
              </div>
              <div className="profile-readonly-field">
                <label className="form-label">Country</label>
                <div className="profile-readonly-value">{user.country}</div>
              </div>
            </div>

            <button type="button" className="btn btn-primary btn-block" onClick={handleEditClick}>
              Edit Profile
            </button>
          </>
        )}

        {isEditing && (
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="profile-name">Full Name</label>
            <div className="form-input-icon">
              <UserFieldIcon />
              <input
                id="profile-name"
                className="form-input"
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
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
                <label className="form-label" htmlFor="profile-house">Flat / House / Door No.</label>
                <div className="form-input-icon">
                  <HomeFieldIcon />
                  <input
                    id="profile-house"
                    className="form-input"
                    type="text"
                    required
                    value={form.houseNumber}
                    onChange={(e) => updateField('houseNumber', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group full">
                <label className="form-label" htmlFor="profile-address">Street / Area</label>
                <input
                  id="profile-address"
                  className="form-input"
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => updateField('address', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-city">City</label>
                <input
                  id="profile-city"
                  className="form-input"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-pincode">Pincode</label>
                <div className="form-input-icon">
                  <HashFieldIcon />
                  <input
                    id="profile-pincode"
                    className="form-input"
                    type="text"
                    required
                    value={form.pincode}
                    onChange={(e) => updateField('pincode', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="profile-country">Country</label>
                <div className="form-input-icon">
                  <GlobeFieldIcon />
                  <select
                    id="profile-country"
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
                <label className="form-label" htmlFor="profile-state">State</label>
                <select
                  id="profile-state"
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

          <div className="profile-edit-actions">
            <button type="button" className="btn btn-outline btn-block" onClick={handleCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
