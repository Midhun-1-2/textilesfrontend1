import { CheckBadgeIcon } from '../icons';
import './Toast.css';

export default function Toast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="toast-wrap" role="status">
      <div className="toast">
        <CheckBadgeIcon className="toast-icon" />
        <span className="toast-message">{message}</span>
        <button type="button" className="toast-close" onClick={onClose} aria-label="Dismiss">
          ×
        </button>
      </div>
    </div>
  );
}
