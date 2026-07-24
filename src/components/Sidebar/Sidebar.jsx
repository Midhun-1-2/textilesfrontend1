import { Link } from 'react-router-dom';
import { categories } from '../../data/products';
import { CloseIcon, UserIcon, WhatsappIcon } from '../icons';
import './Sidebar.css';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Best Sellers', to: '/shop/bestsellers' },
  { label: 'New Arrivals', to: '/shop/new-arrivals' },
  { label: 'All Sarees', to: '/shop' },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-hidden={!open}>
        <div className="sidebar-head">
          <span className="brand-mark sidebar-brand">Niya Collections</span>
          <button className="icon-btn" onClick={onClose} aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>

        <nav className="sidebar-nav">
          <ul className="sidebar-links">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} onClick={onClose}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="sidebar-section-title">Shop By Category</p>
          <ul className="sidebar-links sidebar-categories">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`} onClick={onClose}>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          <a href="tel:+910000000000" className="sidebar-footer-link">
            <UserIcon /> My Account
          </a>
          <a
            href="https://wa.me/910000000000"
            target="_blank"
            rel="noreferrer"
            className="sidebar-footer-link"
          >
            <WhatsappIcon /> Chat with us
          </a>
        </div>
      </aside>
    </>
  );
}
