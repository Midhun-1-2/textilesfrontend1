import { useAnnouncements } from '../../hooks/useAnnouncements';
import './AnnouncementBar.css';

export default function AnnouncementBar() {
  const all = useAnnouncements().filter((a) => a.is_active);
  const messages = all.filter((a) => !a.is_highlight);
  const highlights = all.filter((a) => a.is_highlight);

  if (messages.length === 0 && highlights.length === 0) return null;

  return (
    <div className="announcement-bar">
      {messages.length > 0 && (
        <div className="announcement-msgs">
          {messages.map((a) => (
            <span className="announcement-chip" key={a.id}>
              {a.icon && (
                <span className="announcement-chip-icon" aria-hidden="true">
                  {a.icon}
                </span>
              )}
              {a.text}
            </span>
          ))}
        </div>
      )}
      {highlights.map((a) => (
        <div className="announcement-coupon" key={a.id}>
          {a.icon && (
            <span className="announcement-coupon-icon" aria-hidden="true">
              {a.icon}
            </span>
          )}
          {a.text}
        </div>
      ))}
    </div>
  );
}
