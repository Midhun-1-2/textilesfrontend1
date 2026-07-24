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
              <SareeSwatch id={c.slug} colors={swatchFor(c.slug)} label={c.label} />
            </span>
            <span className="category-label">{c.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function swatchFor(slug) {
  const map = {
    bestsellers: ['#e9dcb8', '#a9822f'],
    'new-arrivals': ['#c4356b', '#e8863f'],
    kanjivaram: ['#5c2456', '#d98f3f'],
    banarasi: ['#5a1420', '#c99a3f'],
    patola: ['#2f6b5e', '#e2a63f'],
    organza: ['#f1c9b8', '#c46a4a'],
    'party-wear': ['#1c2b4a', '#8f9bc2'],
    cotton: ['#f4ecd8', '#8a6a3a'],
  };
  return map[slug] || ['#6b1e2b', '#a97e2f'];
}
