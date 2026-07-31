import logoImg from '../../assets/logo.png';
import './Logo.css';

// Real logo artwork (circular maroon-and-gold "N" monogram). The source file
// had a white square background around the medallion; that's been baked out
// to real alpha transparency (see src/assets/logo.png) so it drops onto any
// background — champagne header, maroon nav, footer — without a white box.
export default function Logo({ className }) {
  return <img src={logoImg} alt="Niya Collections" className={`logo-img ${className || ''}`} />;
}
