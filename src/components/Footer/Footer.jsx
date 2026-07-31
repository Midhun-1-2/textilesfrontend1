import { Link } from 'react-router-dom';
import { categories } from '../../data/products';
import Logo from '../Logo/Logo';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-col footer-brand">
          <div className="footer-brand-row">
            <Logo className="footer-brand-logo" />
            <span className="brand-mark footer-logo">Niya Collections</span>
          </div>
          <p className="footer-blurb">
            Handpicked Banarasi, Kanjivaram and Patola weaves, brought to your wardrobe
            straight from the looms of India. Crafted for the woman who wears her heritage
            with pride.
          </p>
          <div className="footer-social">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">IG</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">FB</a>
            <a href="https://pinterest.com" target="_blank" rel="noreferrer" aria-label="Pinterest">PIN</a>
          </div>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">Shop</h4>
          <ul>
            <li><Link to="/shop/bestsellers">Best Sellers</Link></li>
            <li><Link to="/shop/new-arrivals">New Arrivals</Link></li>
            <li><Link to="/shop/party-wear">Lehengas</Link></li>
            <li><Link to="/shop">All Collections</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">Categories</h4>
          <ul>
            {categories.slice(2).map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`}>{c.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-title">Customer Care</h4>
          <ul>
            <li><a href="#">Track Order</a></li>
            <li><a href="#">Shipping &amp; Returns</a></li>
            <li><a href="#">Size Guide</a></li>
            <li><a href="#">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-col footer-newsletter">
          <h4 className="footer-title">Stay in the Loop</h4>
          <p className="footer-blurb">Get early access to new drops and festive edits.</p>
          <form
            className="newsletter-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <input type="email" placeholder="Your email address" required />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} Niya Collections. All rights reserved.</p>
          <p className="footer-payments">Visa &bull; Mastercard &bull; UPI &bull; Cash on Delivery</p>
        </div>
      </div>
    </footer>
  );
}
