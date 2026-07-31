import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import { createSection, deleteSection, listSections, updateSection } from '../../api/catalog';
import { useAuth } from '../../context/useAuth';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './AdminMaster.css';

export default function SectionMaster() {
  const { user, initializing, isAuthenticated } = useAuth();
  const [sections, setSections] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listSections()
      .then(setSections)
      .catch(() => {});
  }, []);

  if (!initializing && (!isAuthenticated || !user?.is_staff)) {
    return <Navigate to="/" replace />;
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    if (!name.trim()) return;
    setLoading(true);
    try {
      const created = await createSection({ name: name.trim(), is_active: true });
      setSections((list) => [...list, created]);
      setName('');
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(section) {
    setEditingId(section.id);
    setEditName(section.name);
  }

  async function saveEdit(section) {
    setError('');
    try {
      const updated = await updateSection(section.id, { name: editName.trim() });
      setSections((list) => list.map((s) => (s.id === section.id ? updated : s)));
      setEditingId(null);
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    }
  }

  function requestToggle(section) {
    setConfirmAction({ type: 'toggle', item: section });
  }

  function requestToggleHome(section) {
    setConfirmAction({ type: 'toggleHome', item: section });
  }

  function requestDelete(section) {
    if (section.slug === 'sale' || section.product_count > 0) return;
    setConfirmAction({ type: 'delete', item: section });
  }

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, item } = confirmAction;
    setError('');
    try {
      if (type === 'toggle') {
        const updated = await updateSection(item.id, { is_active: !item.is_active });
        setSections((list) => list.map((s) => (s.id === item.id ? updated : s)));
      } else if (type === 'toggleHome') {
        const updated = await updateSection(item.id, { show_in_home: !item.show_in_home });
        setSections((list) => list.map((s) => (s.id === item.id ? updated : s)));
      } else if (type === 'delete') {
        await deleteSection(item.id);
        setSections((list) => list.filter((s) => s.id !== item.id));
      }
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setConfirmAction(null);
    }
  }

  return (
    <div className="container master-page">
      <div className="master-card">
        <h1>Section Master</h1>
        <p className="master-subtitle">
          Any section that's On always shows in the top navigation. "Show in Home" separately controls whether
          it also gets its own carousel on the home page. Turning a section fully Off removes it from both.
          Sale is built-in — on/off only.
        </p>

        {error && <div className="form-banner form-banner-error">{error}</div>}

        <form className="master-form" onSubmit={handleAdd}>
          <input
            className="form-input"
            type="text"
            placeholder="New section name, e.g. Wedding Edit"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding…' : 'Add'}
          </button>
        </form>

        <div className="master-list">
          {sections.length === 0 && <p className="master-empty">No sections yet.</p>}
          {sections.map((s) => {
            const isBuiltIn = s.slug === 'sale';
            return (
              <div className="master-row" key={s.id}>
                {editingId === s.id ? (
                  <div className="master-edit-row">
                    <input
                      className="form-input"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                    />
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => saveEdit(s)}>
                      Save
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingId(null)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <span>
                      <span className="master-row-name">{s.name}</span>
                      <span className="master-row-slug">/{s.slug}</span>
                      {s.product_count > 0 && <span className="master-row-count">{s.product_count} product(s)</span>}
                    </span>
                    <div className="master-row-toggles">
                      <label className="master-toggle">
                        <input type="checkbox" checked={s.is_active} onChange={() => requestToggle(s)} />
                        On
                      </label>
                      <label className="master-toggle">
                        <input type="checkbox" checked={s.show_in_home} onChange={() => requestToggleHome(s)} />
                        Show in Home
                      </label>
                      {!isBuiltIn && (
                        <>
                          <button type="button" className="master-icon-btn" onClick={() => startEdit(s)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="master-icon-btn master-icon-btn-danger"
                            onClick={() => requestDelete(s)}
                            disabled={s.product_count > 0}
                            title={s.product_count > 0 ? 'Cannot delete — products are linked to this section' : ''}
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Delete section?' : 'Change section status?'}
        message={
          confirmAction?.type === 'delete'
            ? `Delete "${confirmAction.item.name}"? This cannot be undone.`
            : confirmAction?.type === 'toggleHome'
              ? `${confirmAction?.item.show_in_home ? 'Hide' : 'Show'} "${confirmAction?.item.name}" on the home page? This won't affect the top navigation.`
              : `${confirmAction?.item.is_active ? 'Turn off' : 'Turn on'} "${confirmAction?.item.name}"? ${
                  confirmAction?.item.is_active ? 'It will disappear from the top nav and home page.' : ''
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
