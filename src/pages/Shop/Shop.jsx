import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard/ProductCard';
import { useCategories } from '../../hooks/useCategories';
import { useProductsByCategory } from '../../hooks/useProducts';
import { useSections } from '../../hooks/useSections';
import './Shop.css';

const sortOptions = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
];

export default function Shop() {
  const { category = 'all' } = useParams();
  const [sort, setSort] = useState('popular');
  const categories = useCategories().filter((c) => c.is_active);
  const sections = useSections().filter((s) => s.is_active && s.slug !== 'sale');
  const filterLinks = [...sections, ...categories];

  const activeLabel = filterLinks.find((c) => c.slug === category)?.name || 'All Sarees';

  const categoryProducts = useProductsByCategory(category);
  const products = useMemo(() => {
    const list = [...categoryProducts];
    if (sort === 'price-low') list.sort((a, b) => a.price - b.price);
    if (sort === 'price-high') list.sort((a, b) => b.price - a.price);
    return list;
  }, [categoryProducts, sort]);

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
            {filterLinks.map((c) => (
              <li key={c.slug}>
                <Link to={`/shop/${c.slug}`} className={category === c.slug ? 'active' : ''}>
                  {c.name}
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
