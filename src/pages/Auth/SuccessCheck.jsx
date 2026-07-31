import { CheckBadgeIcon } from '../../components/icons';

export default function SuccessCheck({ title, subtitle }) {
  return (
    <div className="success-check">
      <span className="success-check-badge">
        <CheckBadgeIcon />
      </span>
      <h1>{title}</h1>
      {subtitle && <p className="auth-subtitle">{subtitle}</p>}
    </div>
  );
}
