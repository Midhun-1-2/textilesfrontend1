import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import { createHeroSlide, deleteHeroSlide, listHeroSlides, updateHeroSlide } from '../../api/catalog';
import { useAuth } from '../../context/useAuth';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './AdminMaster.css';

const MAX_SLIDES = 4;

export default function HeroMaster() {
  const { user, initializing, isAuthenticated } = useAuth();
  const location = useLocation();
  const [slides, setSlides] = useState([]);
  const [newFile, setNewFile] = useState(null);
  const [replacingId, setReplacingId] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const addInputRef = useRef(null);

  useEffect(() => {
    listHeroSlides()
      .then(setSlides)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (location.state?.openAdd) {
      addInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      addInputRef.current?.focus();
    }
  }, [location.state]);

  if (!initializing && (!isAuthenticated || !user?.is_staff)) {
    return <Navigate to="/" replace />;
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    if (!newFile) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('image', newFile);
      formData.append('order', slides.length);
      const created = await createHeroSlide(formData);
      setSlides((list) => [...list, created]);
      setNewFile(null);
      if (addInputRef.current) addInputRef.current.value = '';
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleReplace(slide, file) {
    setError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const updated = await updateHeroSlide(slide.id, formData);
      setSlides((list) => list.map((s) => (s.id === slide.id ? updated : s)));
      setReplacingId(null);
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    }
  }

  function requestToggle(slide) {
    setConfirmAction({ type: 'toggle', item: slide });
  }

  function requestDelete(slide) {
    setConfirmAction({ type: 'delete', item: slide });
  }

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, item } = confirmAction;
    setError('');
    try {
      if (type === 'toggle') {
        const updated = await updateHeroSlide(item.id, { is_active: !item.is_active });
        setSlides((list) => list.map((s) => (s.id === item.id ? updated : s)));
      } else if (type === 'delete') {
        await deleteHeroSlide(item.id);
        setSlides((list) => list.filter((s) => s.id !== item.id));
      }
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmAction(null);
    }
  }

  const atLimit = slides.length >= MAX_SLIDES;

  return (
    <div className="container master-page">
      <div className="master-card">
        <h1>Hero Master</h1>
        <p className="master-subtitle">
          Manage the rotating photos on the homepage banner. Up to {MAX_SLIDES} slides, shown in order and cycled
          automatically. Turn a slide off to pause it without deleting it.
        </p>

        {error && <div className="form-banner form-banner-error">{error}</div>}

        <form className="master-form hero-master-form" onSubmit={handleAdd}>
          <input
            ref={addInputRef}
            className="form-input"
            type="file"
            accept="image/*"
            disabled={atLimit}
            onChange={(e) => setNewFile(e.target.files?.[0] || null)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || atLimit || !newFile}>
            {loading ? 'Adding…' : 'Add Slide'}
          </button>
        </form>
        {atLimit && (
          <p className="master-empty hero-master-limit">
            Maximum of {MAX_SLIDES} slides reached — delete one below before adding another.
          </p>
        )}

        <div className="master-list">
          {slides.length === 0 && <p className="master-empty">No hero slides yet.</p>}
          {slides.map((s) => (
            <div className="master-row hero-master-row" key={s.id}>
              <div className="hero-master-preview">
                <img src={s.image} alt="" />
              </div>
              {replacingId === s.id ? (
                <div className="master-edit-row">
                  <input
                    className="form-input"
                    type="file"
                    accept="image/*"
                    autoFocus
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleReplace(s, file);
                    }}
                  />
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setReplacingId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="master-row-toggles">
                  <label className="master-toggle">
                    <input type="checkbox" checked={s.is_active} onChange={() => requestToggle(s)} />
                    On
                  </label>
                  <button type="button" className="master-icon-btn" onClick={() => setReplacingId(s.id)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="master-icon-btn master-icon-btn-danger"
                    onClick={() => requestDelete(s)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Delete hero slide?' : 'Change slide status?'}
        message={
          confirmAction?.type === 'delete'
            ? 'Delete this hero slide? This cannot be undone.'
            : `${confirmAction?.item.is_active ? 'Turn off' : 'Turn on'} this slide? ${
                confirmAction?.item.is_active ? 'It will stop showing in the homepage rotation.' : ''
              }`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Delete' : 'Yes'}
        danger={confirmAction?.type === 'delete'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
