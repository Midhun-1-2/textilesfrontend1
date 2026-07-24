import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SareeSwatch from '../../components/SareeSwatch/SareeSwatch';
import ProductCard from '../../components/ProductCard/ProductCard';
import { getProductById, getProductsByCategory } from '../../data/products';
import { useCart } from '../../context/useCart';
import { HeartIcon } from '../../components/icons';
import './ProductDetail.css';

const blousePieceOptions = ['With Running Blouse', 'With Stitched Blouse', 'Saree Only'];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = getProductById(id);
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [blouse, setBlouse] = useState(blousePieceOptions[0]);
  const [wishlisted, setWishlisted] = useState(false);

  if (!product) {
    return (
      <div className="container product-not-found">
        <h2>Saree not found</h2>
        <Link to="/shop" className="btn btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const related = getProductsByCategory(product.category).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="product-detail">
      <div className="container">
        <nav className="breadcrumb">
          <Link to="/">Home</Link> / <Link to={`/shop/${product.category}`}>{product.category}</Link> /{' '}
          <span>{product.name}</span>
        </nav>

        <div className="pd-layout">
          <div className="pd-media">
            <SareeSwatch id={product.id} colors={product.colors} label={product.name} />
            {discount > 0 && <span className="product-badge pd-badge">{discount}% OFF</span>}
          </div>

          <div className="pd-info">
            <h1>{product.name}</h1>
            <p className="pd-fabric">{product.fabric}</p>

            <div className="product-price-row pd-price-row">
              <span className="product-price pd-price">₹ {product.price.toLocaleString('en-IN')}</span>
              <span className="product-mrp">MRP ₹ {product.mrp.toLocaleString('en-IN')}</span>
              {discount > 0 && <span className="pd-discount">{discount}% off</span>}
            </div>
            <p className="pd-tax-note">Inclusive of all taxes</p>

            <div className="pd-option-group">
              <p className="pd-option-label">Blouse Piece</p>
              <div className="pd-chip-row">
                {blousePieceOptions.map((opt) => (
                  <button
                    key={opt}
                    className={`pd-chip ${blouse === opt ? 'active' : ''}`}
                    onClick={() => setBlouse(opt)}
                    type="button"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div className="pd-option-group">
              <p className="pd-option-label">Quantity</p>
              <div className="pd-qty-stepper">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  −
                </button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
                  +
                </button>
              </div>
            </div>

            <div className="pd-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  addToCart(product, qty);
                  navigate('/cart');
                }}
              >
                Buy Now
              </button>
              <button type="button" className="btn btn-primary" onClick={() => addToCart(product, qty)}>
                Add to Cart
              </button>
              <button
                type="button"
                className={`icon-btn pd-wishlist ${wishlisted ? 'active' : ''}`}
                onClick={() => setWishlisted((v) => !v)}
                aria-label="Add to wishlist"
              >
                <HeartIcon filled={wishlisted} />
              </button>
            </div>

            <dl className="pd-meta">
              <div>
                <dt>Fabric</dt>
                <dd>{product.fabric}</dd>
              </div>
              <div>
                <dt>Care</dt>
                <dd>Dry clean only</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>6.3m saree + 0.8m blouse piece</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>5–7 business days, free above ₹1,999</dd>
              </div>
            </dl>
          </div>
        </div>

        {related.length > 0 && (
          <section className="pd-related">
            <div className="section-head">
              <span className="eyebrow">You May Also Like</span>
              <h2>More from {product.category}</h2>
            </div>
            <div className="product-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
