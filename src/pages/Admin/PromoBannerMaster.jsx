import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { createPromoBanner, listPromoBanners, updatePromoBanner } from '../../api/catalog';
import { useAuth } from '../../context/useAuth';
import { useCategories } from '../../hooks/useCategories';
import { useSections } from '../../hooks/useSections';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './AdminMaster.css';

const STATIC_LINKS = [
  { label: 'Home', value: '/' },
  { label: 'All Sarees (Shop)', value: '/shop' },
];

const initialForm = {
  eyebrow: '',
  title: '',
  subtitle: '',
  cta_label: '',
  cta_link: '',
};

export default function PromoBannerMaster() {
  const { user, initializing, isAuthenticated } = useAuth();
  const sections = useSections().filter((s) => s.is_active);
  const categories = useCategories().filter((c) => c.is_active);
  const [banner, setBanner] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [isActive, setIsActive] = useState(true);
  const [showButton, setShowButton] = useState(true);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loadingBanner, setLoadingBanner] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listPromoBanners()
      .then((data) => {
        const existing = data[0] || null;
        setBanner(existing);
        if (existing) {
          setForm({
            eyebrow: existing.eyebrow || '',
            title: existing.title || '',
            subtitle: existing.subtitle || '',
            cta_label: existing.cta_label || '',
            cta_link: existing.cta_link || '',
          });
          setIsActive(existing.is_active);
          setShowButton(existing.show_button);
          setImagePreview(existing.image || '');
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingBanner(false));
  }, []);

  if (!initializing && (!isAuthenticated || !user?.is_staff)) {
    return <Navigate to="/" replace />;
  }

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setSuccess('');
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0] || null;
    if (imageFile && imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    if (file) setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!banner && !imageFile) {
      setError('Please choose a banner image.');
      return;
    }

    const formData = new FormData();
    formData.append('eyebrow', form.eyebrow.trim());
    formData.append('title', form.title.trim());
    formData.append('subtitle', form.subtitle.trim());
    formData.append('cta_label', form.cta_label.trim());
    formData.append('cta_link', form.cta_link.trim());
    formData.append('show_button', showButton);
    formData.append('is_active', isActive);
    if (imageFile) formData.append('image', imageFile);

    setLoading(true);
    try {
      const saved = banner ? await updatePromoBanner(banner.id, formData) : await createPromoBanner(formData);
      setBanner(saved);
      setImageFile(null);
      setSuccess('Promo banner saved.');
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loadingBanner) {
    return (
      <div className="container master-page">
        <div className="master-card">
          <p className="master-subtitle">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container master-page">
      <div className="master-card">
        <h1>Promo Banner</h1>
        <p className="master-subtitle">
          The single promotional banner shown between homepage sections. Turn it off to hide it without losing
          your text and image.
        </p>

        {error && <div className="form-banner form-banner-error">{error}</div>}
        {success && <div className="form-banner form-banner-success">{success}</div>}

        <form className="promo-master-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="promo-eyebrow">Eyebrow</label>
            <input
              id="promo-eyebrow"
              className="form-input"
              type="text"
              placeholder="e.g. Wedding Edit"
              value={form.eyebrow}
              onChange={(e) => updateField('eyebrow', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="promo-title">Title</label>
            <input
              id="promo-title"
              className="form-input"
              type="text"
              required
              placeholder="e.g. The Kanjivaram Grace"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="promo-subtitle">Subtitle</label>
            <input
              id="promo-subtitle"
              className="form-input"
              type="text"
              placeholder="A short supporting line"
              value={form.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
            />
          </div>

          <label className="master-checkbox-inline">
            <input type="checkbox" checked={showButton} onChange={(e) => setShowButton(e.target.checked)} />
            Show button
          </label>

          <div className="promo-master-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="promo-cta-label">Button Label</label>
              <input
                id="promo-cta-label"
                className="form-input"
                type="text"
                placeholder="e.g. Shop Kanjivaram"
                value={form.cta_label}
                disabled={!showButton}
                onChange={(e) => updateField('cta_label', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="promo-cta-link">Button Link</label>
              <select
                id="promo-cta-link"
                className="form-input form-select"
                disabled={!showButton}
                value={form.cta_link}
                onChange={(e) => updateField('cta_link', e.target.value)}
              >
                <option value="">Select a destination</option>
                {!STATIC_LINKS.some((l) => l.value === form.cta_link) &&
                  !sections.some((s) => `/shop/${s.slug}` === form.cta_link) &&
                  !categories.some((c) => `/shop/${c.slug}` === form.cta_link) &&
                  form.cta_link && <option value={form.cta_link}>{form.cta_link} (custom)</option>}
                <optgroup label="Pages">
                  {STATIC_LINKS.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Sections">
                  {sections.map((s) => (
                    <option key={s.slug} value={`/shop/${s.slug}`}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Categories">
                  {categories.map((c) => (
                    <option key={c.slug} value={`/shop/${c.slug}`}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="promo-image">
              Banner Image{banner ? ' (leave blank to keep current)' : ''}
            </label>
            <input
              id="promo-image"
              className="form-input"
              type="file"
              accept="image/*"
              required={!banner}
              onChange={handleImageChange}
            />
            {imagePreview && (
              <div className="promo-master-preview">
                <img src={imagePreview} alt="Promo banner preview" />
              </div>
            )}
          </div>

          <label className="master-checkbox-inline">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Show on homepage
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Saving…' : 'Save Banner'}
          </button>
        </form>
      </div>
    </div>
  );
}
