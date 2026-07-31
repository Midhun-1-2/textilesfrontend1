import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../context/useAuth';
import { useCart } from '../../context/useCart';
import { useWishlist } from '../../context/useWishlist';
import { useCategories } from '../../hooks/useCategories';
import { useSections } from '../../hooks/useSections';
import { MenuIcon, SearchIcon, UserIcon, BagIcon, HeartIcon, ChevronDown } from '../icons';
import Logo from '../Logo/Logo';
import CategoryScroller from '../CategoryScroller/CategoryScroller';
import './Header.css';

function useClickOutside(open, setOpen) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open, setOpen]);
  return ref;
}

export default function Header({ onMenuClick }) {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, isAuthenticated, logout } = useAuth();
  const categories = useCategories();
  const shopByLinks = categories.filter((c) => c.is_active);
  const sections = useSections();
  // Every active section is compulsory in the top nav, regardless of its
  // "show in home" flag — Sale gets its own dedicated pill instead.
  const navSections = sections.filter((s) => s.is_active && s.slug !== 'sale');
  const saleSection = sections.find((s) => s.slug === 'sale');
  const saleActive = Boolean(saleSection && saleSection.is_active);
  const [shopByOpen, setShopByOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [showStrip, setShowStrip] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';
  // "/shop/:slug" is shared by both categories and sections — only treat it as
  // the Collections tab when the slug isn't one of the dedicated section pills.
  const sectionSlugSet = new Set(sections.map((s) => s.slug));
  const shopSlugMatch = location.pathname.match(/^\/shop\/([^/]+)$/);
  const isCollectionsActive =
    location.pathname === '/shop' || (Boolean(shopSlugMatch) && !sectionSlugSet.has(shopSlugMatch[1]));
  const accountRef = useClickOutside(accountOpen, setAccountOpen);
  const adminRef = useClickOutside(adminOpen, setAdminOpen);
  const shopByRef = useClickOutside(shopByOpen, setShopByOpen);

  useEffect(() => {
    let ticking = false;

    const measure = () => {
      const y = window.scrollY;
      setAtTop(y < 8);
      // hysteresis gap between show/hide thresholds kills boundary flicker
      setShowStrip((prev) => (prev ? y > 8 : y > 32));
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (searchValue.trim()) navigate('/shop');
  }

  async function handleLogout() {
    setAccountOpen(false);
    await logout();
    navigate('/');
  }

  return (
    <header className={`site-header ${atTop ? '' : 'header-scrolled'}`}>
      <div className="header-bar">
        <div className="container header-row">
          <div className="header-side header-left">
            <button className="icon-btn hamburger" onClick={onMenuClick} aria-label="Open menu">
              <MenuIcon />
            </button>
            <button
              type="button"
              className="icon-btn search-mobile-btn"
              onClick={() => navigate('/shop')}
              aria-label="Search"
            >
              <SearchIcon />
            </button>
            <form className="header-search" onSubmit={handleSearchSubmit} role="search">
              <SearchIcon className="header-search-icon" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search for sarees, collections..."
                aria-label="Search for sarees, collections"
              />
            </form>
          </div>

          <Link to="/" className="brand">
            <Logo className="brand-logo" />
            <span className="brand-text">
              <span className="brand-mark">Niya</span>
              <span className="brand-sub">Collections</span>
            </span>
          </Link>

          <div className="header-side header-right">
            <div className="nav-dropdown account-dropdown" ref={accountRef}>
              <button
                className="icon-btn account-desktop"
                aria-label={isAuthenticated ? 'Account' : 'Sign in'}
                onClick={() => (isAuthenticated ? setAccountOpen((v) => !v) : navigate('/login'))}
              >
                <UserIcon />
              </button>
              {isAuthenticated && accountOpen && (
                <div className="dropdown-panel account-panel">
                  <Link
                    to="/profile"
                    className="dropdown-item account-name-link"
                    onClick={() => setAccountOpen(false)}
                  >
                    Hi, {user.name.split(' ')[0]}
                  </Link>
                  <button type="button" className="dropdown-item account-logout" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              )}
            </div>
            <Link to="/wishlist" className="icon-btn wishlist-header-btn" aria-label="Wishlist">
              <HeartIcon />
              <span className="header-count">{wishlistCount}</span>
            </Link>
            <Link to="/cart" className="icon-btn cart-btn" aria-label="Cart">
              <BagIcon />
              <span className="header-count">{cartCount}</span>
            </Link>
          </div>
        </div>

        <nav className="primary-nav">
          {navSections.map((s) => (
            <NavLink key={s.slug} to={`/shop/${s.slug}`} className="nav-link">
              {s.name}
            </NavLink>
          ))}
          <div className="nav-dropdown" ref={shopByRef}>
            <button
              type="button"
              className="nav-link nav-dropdown-trigger"
              onClick={() => setShopByOpen((v) => !v)}
            >
              Shop By <ChevronDown />
            </button>
            {shopByOpen && (
              <div className="dropdown-panel">
                {shopByLinks.map((c) => (
                  <Link key={c.slug} to={`/shop/${c.slug}`} className="dropdown-item" onClick={() => setShopByOpen(false)}>
                    {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link to="/shop" className={`nav-link ${isCollectionsActive ? 'active' : ''}`}>
            Collections
          </Link>
          {saleActive && (
            <Link to="/shop/sale" className="nav-pill">
              <span className="nav-pill-icon" aria-hidden="true">🔥</span>
              <span className="nav-pill-text">Sale</span>
            </Link>
          )}
          {isAuthenticated && user.is_staff && (
            <div className="nav-dropdown admin-dropdown" ref={adminRef}>
              <button
                type="button"
                className="nav-link nav-dropdown-trigger"
                onClick={() => setAdminOpen((v) => !v)}
              >
                Admin <ChevronDown />
              </button>
              {adminOpen && (
                <div className="dropdown-panel">
                  <Link to="/admin/hero" className="dropdown-item" onClick={() => setAdminOpen(false)}>
                    Hero Master
                  </Link>
                  <Link to="/admin/promo" className="dropdown-item" onClick={() => setAdminOpen(false)}>
                    Promo Banner
                  </Link>
                  <Link to="/admin/categories" className="dropdown-item" onClick={() => setAdminOpen(false)}>
                    Category Master
                  </Link>
                  <Link to="/admin/sections" className="dropdown-item" onClick={() => setAdminOpen(false)}>
                    Section Master
                  </Link>
                  <Link to="/admin/announcements" className="dropdown-item" onClick={() => setAdminOpen(false)}>
                    Announcement Master
                  </Link>
                  <Link to="/add-product" className="dropdown-item" onClick={() => setAdminOpen(false)}>
                    Add Product
                  </Link>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>

      {isHome && (
        <div className={`mobile-category-strip ${showStrip ? 'strip-visible' : 'strip-hidden'}`}>
          <CategoryScroller />
        </div>
      )}
    </header>
  );
}
