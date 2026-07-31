import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import { useCategories } from '../../hooks/useCategories';
import { useSections } from '../../hooks/useSections';
import { CloseIcon, UserIcon, ChevronDown } from '../icons';
import './Sidebar.css';

export default function Sidebar({ open, onClose }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [adminOpen, setAdminOpen] = useState(false);
  const allSections = useSections();
  const sections = allSections.filter((s) => s.is_active && s.slug !== 'sale');
  const categories = useCategories().filter((c) => c.is_active);
  const saleSection = allSections.find((s) => s.slug === 'sale');
  const saleActive = Boolean(saleSection && saleSection.is_active);

  async function handleLogoutClick() {
    await logout();
    onClose();
    navigate('/');
  }

  function handleSignInClick() {
    onClose();
    navigate('/login');
  }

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
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">
            <CloseIcon width={15} height={15} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <ul className="sidebar-links">
            <li>
              <Link to="/" onClick={onClose}>
                Home
              </Link>
            </li>
            {sections.map((s) => (
              <li key={s.slug}>
                <Link to={`/shop/${s.slug}`} onClick={onClose}>
                  {s.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/shop" onClick={onClose}>
                All Sarees
              </Link>
            </li>
            {saleActive && (
              <li>
                <Link to="/shop/sale" onClick={onClose} className="sidebar-sale-link">
                  <span aria-hidden="true">🔥</span> Sale
                </Link>
              </li>
            )}
          </ul>

          <p className="sidebar-section-title">Shop By Category</p>
          <ul className="sidebar-links sidebar-categories">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`} onClick={onClose}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-footer">
          {isAuthenticated ? (
            <>
              <Link to="/profile" onClick={onClose} className="sidebar-footer-link">
                <UserIcon /> Hi, {user.name.split(' ')[0]}
              </Link>
              {user.is_staff && (
                <div className="sidebar-admin-block">
                  <button
                    type="button"
                    className="sidebar-footer-link sidebar-admin-toggle"
                    onClick={() => setAdminOpen((v) => !v)}
                    aria-expanded={adminOpen}
                  >
                    <UserIcon /> Admin
                    <ChevronDown className={`sidebar-admin-chevron ${adminOpen ? 'open' : ''}`} />
                  </button>
                  {adminOpen && (
                    <div className="sidebar-admin-links">
                      <Link to="/admin/hero" onClick={onClose} className="sidebar-admin-link">
                        Hero Master
                      </Link>
                      <Link to="/admin/promo" onClick={onClose} className="sidebar-admin-link">
                        Promo Banner
                      </Link>
                      <Link to="/admin/categories" onClick={onClose} className="sidebar-admin-link">
                        Category Master
                      </Link>
                      <Link to="/admin/sections" onClick={onClose} className="sidebar-admin-link">
                        Section Master
                      </Link>
                      <Link to="/admin/announcements" onClick={onClose} className="sidebar-admin-link">
                        Announcement Master
                      </Link>
                      <Link to="/add-product" onClick={onClose} className="sidebar-admin-link">
                        Add Product
                      </Link>
                    </div>
                  )}
                </div>
              )}
              <button type="button" className="sidebar-footer-link sidebar-account-btn" onClick={handleLogoutClick}>
                <UserIcon /> Logout
              </button>
            </>
          ) : (
            <button type="button" className="sidebar-footer-link sidebar-account-btn" onClick={handleSignInClick}>
              <UserIcon /> Sign In / Register
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
