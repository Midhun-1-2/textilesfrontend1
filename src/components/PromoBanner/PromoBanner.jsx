import { Link } from 'react-router-dom';
import DrapeArt from '../DrapeArt/DrapeArt';
import './PromoBanner.css';

export default function PromoBanner({
  eyebrow,
  title,
  subtitle,
  cta = 'Discover',
  to = '/shop',
  colors = ['#4c1420', '#a97e2f'],
  align = 'left',
  seed,
}) {
  const artSeed = (seed || to).replace(/[^a-zA-Z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'promo';

  return (
    <section className={`promo-banner align-${align}`}>
      <DrapeArt colors={colors} seed={artSeed} className="promo-photo" />
      <div className="promo-banner-inner">
        {eyebrow && <span className="eyebrow promo-eyebrow">{eyebrow}</span>}
        <h2 className="promo-title">{title}</h2>
        {subtitle && <p className="promo-subtitle">{subtitle}</p>}
        <Link to={to} className="btn btn-primary promo-cta">
          {cta}
        </Link>
      </div>
    </section>
  );
}
