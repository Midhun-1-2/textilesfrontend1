import { Link } from 'react-router-dom';
import DrapeArt from '../DrapeArt/DrapeArt';
import { promoImageId } from '../../data/productImages';
import './PromoBanner.css';

export default function PromoBanner({
  eyebrow,
  title,
  subtitle,
  cta = 'Discover',
  to = '/shop',
  align = 'left',
  photoId = promoImageId,
  image,
  showButton = true,
  isAdmin = false,
}) {
  return (
    <section className={`promo-banner align-${align}`}>
      {image ? (
        <img className="promo-photo drape-art" src={image} alt="" aria-hidden="true" />
      ) : (
        <DrapeArt photoId={photoId} className="promo-photo" />
      )}
      <div className="promo-banner-inner">
        {eyebrow && <span className="eyebrow promo-eyebrow">{eyebrow}</span>}
        <h2 className="promo-title">{title}</h2>
        {subtitle && <p className="promo-subtitle">{subtitle}</p>}
        {showButton && (
          <Link to={to} className="btn btn-primary promo-cta">
            {cta}
          </Link>
        )}
      </div>
      {isAdmin && (
        <div className="promo-admin-actions">
          <Link to="/admin/promo" className="promo-admin-btn">
            Edit
          </Link>
        </div>
      )}
    </section>
  );
}
