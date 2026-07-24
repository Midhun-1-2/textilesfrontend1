import { Link, NavLink, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { categories } from '../../data/products';
import { useCart } from '../../context/useCart';
import { MenuIcon, SearchIcon, UserIcon, BagIcon, WhatsappIcon, ChevronDown } from '../icons';
import CategoryScroller from '../CategoryScroller/CategoryScroller';
import './Header.css';

const shopByLinks = categories.filter((c) => !['bestsellers', 'new-arrivals'].includes(c.slug));

export default function Header({ onMenuClick }) {
  const { cartCount } = useCart();
  const [shopByOpen, setShopByOpen] = useState(false);
  const [atTop, setAtTop] = useState(true);
  const [showStrip, setShowStrip] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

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

  return (
    <header className={`site-header ${atTop ? '' : 'header-scrolled'}`}>
      <div className="header-bar">
        <div className="container header-row">
          <div className="header-side header-left">
            <button className="icon-btn hamburger" onClick={onMenuClick} aria-label="Open menu">
              <MenuIcon />
            </button>
            <button className="icon-btn search-desktop" aria-label="Search">
              <SearchIcon />
            </button>
          </div>

          <Link to="/" className="brand">
            <span className="brand-mark">Vastraa</span>
            <span className="brand-sub">by Handloom Co.</span>
          </Link>

          <div className="header-side header-right">
            <a
              className="icon-btn whatsapp-desktop"
              href="https://wa.me/910000000000"
              target="_blank"
              rel="noreferrer"
              aria-label="Chat on WhatsApp"
            >
              <WhatsappIcon />
            </a>
            <button className="icon-btn account-desktop" aria-label="Account">
              <UserIcon />
            </button>
            <Link to="/cart" className="icon-btn cart-btn" aria-label="Cart">
              <BagIcon />
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>
          </div>
        </div>

        <nav className="primary-nav">
          <NavLink to="/shop/bestsellers" className="nav-link">
            Best Sellers
          </NavLink>
          <NavLink to="/shop/new-arrivals" className="nav-link">
            New Arrivals
          </NavLink>
          <div
            className="nav-dropdown"
            onMouseEnter={() => setShopByOpen(true)}
            onMouseLeave={() => setShopByOpen(false)}
          >
            <button className="nav-link nav-dropdown-trigger">
              Shop By <ChevronDown />
            </button>
            {shopByOpen && (
              <div className="dropdown-panel">
                {shopByLinks.map((c) => (
                  <Link key={c.slug} to={`/shop/${c.slug}`} className="dropdown-item">
                    {c.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <NavLink to="/shop/party-wear" className="nav-link">
            Lehengas
          </NavLink>
          <NavLink to="/shop" className="nav-link">
            Collections
          </NavLink>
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
