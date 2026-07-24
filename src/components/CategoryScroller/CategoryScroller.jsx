import { Link } from 'react-router-dom';
import { categories } from '../../data/products';
import SareeSwatch from '../SareeSwatch/SareeSwatch';
import './CategoryScroller.css';

export default function CategoryScroller({ className = '' }) {
  return (
    <div className={`category-scroller ${className}`}>
      <div className="category-scroller-track">
        {categories.map((c) => (
          <Link key={c.slug} to={`/shop/${c.slug}`} className="category-pill">
            <span className="category-avatar">
              <SareeSwatch id={c.slug} label={c.label} />
            </span>
            <span className="category-label">{c.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
