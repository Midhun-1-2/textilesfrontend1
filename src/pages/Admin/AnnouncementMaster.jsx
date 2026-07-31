import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import {
  createAnnouncement,
  deleteAnnouncement,
  listAnnouncements,
  updateAnnouncement,
} from '../../api/catalog';
import { useAuth } from '../../context/useAuth';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './AdminMaster.css';

export default function AnnouncementMaster() {
  const { user, initializing, isAuthenticated } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [text, setText] = useState('');
  const [icon, setIcon] = useState('');
  const [isHighlight, setIsHighlight] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [editIcon, setEditIcon] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listAnnouncements()
      .then(setAnnouncements)
      .catch(() => {});
  }, []);

  if (!initializing && (!isAuthenticated || !user?.is_staff)) {
    return <Navigate to="/" replace />;
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    if (!text.trim()) return;
    setLoading(true);
    try {
      const created = await createAnnouncement({
        text: text.trim(),
        icon: icon.trim(),
        is_active: true,
        is_highlight: isHighlight,
      });
      setAnnouncements((list) => [...list, created]);
      setText('');
      setIcon('');
      setIsHighlight(false);
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setEditText(item.text);
    setEditIcon(item.icon);
  }

  async function saveEdit(item) {
    setError('');
    try {
      const updated = await updateAnnouncement(item.id, { text: editText.trim(), icon: editIcon.trim() });
      setAnnouncements((list) => list.map((a) => (a.id === item.id ? updated : a)));
      setEditingId(null);
      notifyCatalogChange();
    } catch (err) {
      setError(err.message);
    }
  }

  function requestToggle(item) {
    setConfirmAction({ type: 'toggle', item });
  }

  function requestToggleHighlight(item) {
    setConfirmAction({ type: 'toggleHighlight', item });
  }

  function requestDelete(item) {
    setConfirmAction({ type: 'delete', item });
  }

  async function handleConfirm() {
    if (!confirmAction) return;
    const { type, item } = confirmAction;
    setError('');
    try {
      if (type === 'toggle') {
        const updated = await updateAnnouncement(item.id, { is_active: !item.is_active });
        setAnnouncements((list) => list.map((a) => (a.id === item.id ? updated : a)));
      } else if (type === 'toggleHighlight') {
        const updated = await updateAnnouncement(item.id, { is_highlight: !item.is_highlight });
        setAnnouncements((list) => list.map((a) => (a.id === item.id ? updated : a)));
      } else if (type === 'delete') {
        await deleteAnnouncement(item.id);
        setAnnouncements((list) => list.filter((a) => a.id !== item.id));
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
        <h1>Announcement Master</h1>
        <p className="master-subtitle">
          Manages the strip above the top navigation. Regular messages scroll in the left row. Highlight
          messages show in the bold banner (like a coupon code). Turn a message off to hide it.
        </p>

        {error && <div className="form-banner form-banner-error">{error}</div>}

        <form className="master-form announcement-form" onSubmit={handleAdd}>
          <input
            className="form-input announcement-icon-input"
            type="text"
            placeholder="🚚"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
          />
          <input
            className="form-input"
            type="text"
            placeholder="New message, e.g. Free gift wrapping on all orders"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <label className="master-checkbox-inline announcement-highlight-check">
            <input type="checkbox" checked={isHighlight} onChange={(e) => setIsHighlight(e.target.checked)} />
            Highlight
          </label>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Adding…' : 'Add'}
          </button>
        </form>

        <div className="master-list">
          {announcements.length === 0 && <p className="master-empty">No announcements yet.</p>}
          {announcements.map((a) => (
            <div className="master-row" key={a.id}>
              {editingId === a.id ? (
                <div className="master-edit-row">
                  <input
                    className="form-input announcement-icon-input"
                    type="text"
                    value={editIcon}
                    onChange={(e) => setEditIcon(e.target.value)}
                  />
                  <input
                    className="form-input"
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    autoFocus
                  />
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => saveEdit(a)}>
                    Save
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <span>
                    {a.icon && <span className="master-row-icon">{a.icon}</span>}
                    <span className="master-row-name">{a.text}</span>
                    {a.is_highlight && <span className="master-row-count">Highlight</span>}
                  </span>
                  <div className="master-row-toggles">
                    <label className="master-toggle">
                      <input type="checkbox" checked={a.is_active} onChange={() => requestToggle(a)} />
                      Active
                    </label>
                    <label className="master-toggle">
                      <input type="checkbox" checked={a.is_highlight} onChange={() => requestToggleHighlight(a)} />
                      Highlight
                    </label>
                    <button type="button" className="master-icon-btn" onClick={() => startEdit(a)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="master-icon-btn master-icon-btn-danger"
                      onClick={() => requestDelete(a)}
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
        title={confirmAction?.type === 'delete' ? 'Delete announcement?' : 'Change status?'}
        message={
          confirmAction?.type === 'delete'
            ? `Delete "${confirmAction.item.text}"? This cannot be undone.`
            : confirmAction?.type === 'toggleHighlight'
              ? `${confirmAction?.item.is_highlight ? 'Move' : 'Move'} "${confirmAction?.item.text}" ${
                  confirmAction?.item.is_highlight ? 'out of' : 'into'
                } the highlight banner?`
              : `${confirmAction?.item.is_active ? 'Hide' : 'Show'} "${confirmAction?.item.text}" on the top bar?`
        }
        confirmLabel={confirmAction?.type === 'delete' ? 'Delete' : 'Yes'}
        danger={confirmAction?.type === 'delete'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
