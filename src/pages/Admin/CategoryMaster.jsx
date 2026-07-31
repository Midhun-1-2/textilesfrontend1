import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../../api/catalog';
import { useAuth } from '../../context/useAuth';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './AdminMaster.css';

export default function CategoryMaster() {
  const { user, initializing, isAuthenticated } = useAuth();
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // { type: 'toggle' | 'delete', item }
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listCategories()
      .then(setCategories)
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
      const created = await createCategory({ name: name.trim(), is_active: true });
      setCategories((list) => [...list, created]);
      setName('');
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(cat) {
    setEditingId(cat.id);
    setEditName(cat.name);
  }

  async function saveEdit(cat) {
    setError('');
    try {
      const updated = await updateCategory(cat.id, { name: editName.trim() });
      setCategories((list) => list.map((c) => (c.id === cat.id ? updated : c)));
      setEditingId(null);
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    }
  }

  function requestToggle(cat) {
    setConfirmAction({ type: 'toggle', item: cat });
  }

  function requestDelete(cat) {
    if (cat.product_count > 0) return;
    setConfirmAction({ type: 'delete', item: cat });
  }

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, item } = confirmAction;
    setError('');
    try {
      if (type === 'toggle') {
        const updated = await updateCategory(item.id, { is_active: !item.is_active });
        setCategories((list) => list.map((c) => (c.id === item.id ? updated : c)));
      } else if (type === 'delete') {
        await deleteCategory(item.id);
        setCategories((list) => list.filter((c) => c.id !== item.id));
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
        <h1>Category Master</h1>
        <p className="master-subtitle">
          Categories added here show up in Shop By and in Add Product's category list. Turning a category off
          hides it — and every product in it — everywhere on the site.
        </p>

        {error && <div className="form-banner form-banner-error">{error}</div>}

        <form className="master-form" onSubmit={handleAdd}>
          <input
            className="form-input"
            type="text"
            placeholder="New category name, e.g. Silk Blend"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding…' : 'Add'}
          </button>
        </form>

        <div className="master-list">
          {categories.length === 0 && <p className="master-empty">No categories yet.</p>}
          {categories.map((c) => (
            <div className="master-row" key={c.id}>
              {editingId === c.id ? (
                <div className="master-edit-row">
                  <input
                    className="form-input"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    autoFocus
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => saveEdit(c)}>
                    Save
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span>
                    <span className="master-row-name">{c.name}</span>
                    <span className="master-row-slug">/{c.slug}</span>
                    {c.product_count > 0 && <span className="master-row-count">{c.product_count} product(s)</span>}
                  </span>
                  <div className="master-row-toggles">
                    <label className="master-toggle">
                      <input type="checkbox" checked={c.is_active} onChange={() => requestToggle(c)} />
                      Active
                    </label>
                    <button type="button" className="master-icon-btn" onClick={() => startEdit(c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="master-icon-btn master-icon-btn-danger"
                      onClick={() => requestDelete(c)}
                      disabled={c.product_count > 0}
                      title={c.product_count > 0 ? 'Cannot delete — products are linked to this category' : ''}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={confirmAction?.type === 'delete' ? 'Delete category?' : 'Change category status?'}
        message={
          confirmAction?.type === 'delete'
            ? `Delete "${confirmAction.item.name}"? This cannot be undone.`
            : `${confirmAction?.item.is_active ? 'Deactivate' : 'Activate'} "${confirmAction?.item.name}"? ${
                confirmAction?.item.is_active ? 'It and its products will be hidden site-wide.' : ''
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
