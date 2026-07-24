import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard/ProductCard';
import { categories, getProductsByCategory } from '../../data/products';
import './Shop.css';

const sortOptions = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
];

export default function Shop() {
  const { category = 'all' } = useParams();
  const [sort, setSort] = useState('popular');

  const activeLabel =
    categories.find((c) => c.slug === category)?.label || 'All Sarees';

  const products = useMemo(() => {
    const list = [...getProductsByCategory(category)];
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
    return list;
  }, [category, sort]);

  return (
    <div className="shop-page">
      <div className="shop-banner">
        <div className="container">
          <span className="eyebrow">Collection</span>
          <h1>{activeLabel}</h1>
          <p>{products.length} sarees</p>
        </div>
      </div>

      <div className="container shop-layout">
        <aside className="shop-filters">
          <h3>Categories</h3>
          <ul className="filter-list">
            <li>
              <Link to="/shop" className={category === 'all' ? 'active' : ''}>
                All Sarees
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`} className={category === c.slug ? 'active' : ''}>
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div className="shop-main">
          <div className="shop-toolbar">
            <span>{products.length} results</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {products.length === 0 ? (
            <p className="shop-empty">No sarees found in this collection yet.</p>
          ) : (
            <div className="product-grid shop-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
