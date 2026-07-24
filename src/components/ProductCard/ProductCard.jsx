import { useState } from 'react';
import { Link } from 'react-router-dom';
import SareeSwatch from '../SareeSwatch/SareeSwatch';
import { HeartIcon } from '../icons';
import { useCart } from '../../context/useCart';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { items, addToCart, updateQty, removeFromCart } = useCart();
  const [wishlisted, setWishlisted] = useState(false);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const cartItem = items.find((i) => i.id === product.id);
  const qty = cartItem?.qty || 0;

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-media">
        <SareeSwatch id={product.id} label={product.name} className="product-swatch" />
        {discount > 0 && <span className="product-badge">{discount}% OFF</span>}
        <button
          type="button"
          className={`wishlist-btn ${wishlisted ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            setWishlisted((v) => !v);
          }}
          aria-label="Add to wishlist"
        >
          <HeartIcon filled={wishlisted} />
        </button>
      </Link>
      <div className="product-info">
        <Link to={`/product/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <p className="product-fabric">{product.fabric}</p>
        <div className="product-price-row">
          <span className="product-price">₹ {product.price.toLocaleString('en-IN')}</span>
          {product.mrp > product.price && (
            <span className="product-mrp">MRP ₹ {product.mrp.toLocaleString('en-IN')}</span>
          )}
        </div>

        {qty > 0 ? (
          <div className="cart-qty-stepper">
            <button
              type="button"
              onClick={() => (qty === 1 ? removeFromCart(product.id) : updateQty(product.id, qty - 1))}
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span>{qty}</span>
            <button type="button" onClick={() => updateQty(product.id, qty + 1)} aria-label="Increase quantity">
              +
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-outline btn-block add-to-cart" onClick={() => addToCart(product)}>
            Add to Cart
          </button>
        )}
      </div>
    </article>
  );
}
