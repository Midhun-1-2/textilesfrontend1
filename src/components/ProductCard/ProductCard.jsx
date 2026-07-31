import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog';
import SareeSwatch from '../SareeSwatch/SareeSwatch';
import { HeartIcon } from '../icons';
import { deleteProduct } from '../../api/products';
import { useAuth } from '../../context/useAuth';
import { useCart } from '../../context/useCart';
import { useWishlist } from '../../context/useWishlist';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { items, addToCart, updateQty, removeFromCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const wishlisted = isWishlisted(product.id);
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);
  const colors = product.colors || [];
  const [selectedColor, setSelectedColor] = useState(colors[0] || null);
  const cartItem = items.find((i) => i.id === product.id && (i.color ?? null) === (selectedColor ?? null));
  const qty = cartItem?.qty || 0;

  const isAdmin = Boolean(isAuthenticated && user?.is_staff);
  const canManage = isAdmin && Boolean(product.backendId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteProduct(product.backendId);
      notifyCatalogChange();
      setConfirmDelete(false);
    } catch {
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-media">
        <SareeSwatch id={product.id} label={product.name} image={product.image} className="product-swatch" />
        {discount > 0 && <span className="product-badge">{discount}% OFF</span>}
        <button
          type="button"
          className={`wishlist-btn ${wishlisted ? 'active' : ''}`}
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product);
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

        {colors.length > 0 && (
          <div className="product-color-row" role="group" aria-label="Available colors">
            {colors.map((hex) => (
              <button
                type="button"
                key={hex}
                className={`product-color-dot ${selectedColor === hex ? 'active' : ''}`}
                style={{ background: hex }}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedColor(hex);
                }}
                aria-label={`Select color ${hex}`}
                aria-pressed={selectedColor === hex}
              />
            ))}
          </div>
        )}

        <div className="product-price-row">
          <span className="product-price">₹ {product.price.toLocaleString('en-IN')}</span>
          {product.mrp > product.price && (
            <span className="product-mrp">MRP ₹ {product.mrp.toLocaleString('en-IN')}</span>
          )}
        </div>

        {canManage ? (
          <div className="product-admin-actions">
            <button
              type="button"
              className="btn btn-outline btn-block"
              onClick={() => navigate(`/add-product/${product.backendId}`)}
            >
              Edit
            </button>
            <button type="button" className="btn btn-danger btn-block" onClick={() => setConfirmDelete(true)}>
              Delete
            </button>
          </div>
        ) : qty > 0 ? (
          <div className="cart-qty-stepper">
            <button
              type="button"
              onClick={() =>
                qty === 1
                  ? removeFromCart(product.id, selectedColor)
                  : updateQty(product.id, qty - 1, selectedColor)
              }
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span>{qty}</span>
            <button
              type="button"
              onClick={() => updateQty(product.id, qty + 1, selectedColor)}
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn btn-outline btn-block add-to-cart"
            onClick={() => addToCart(product, 1, selectedColor)}
          >
            Add to Cart
          </button>
        )}
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete product?"
        message={`Delete "${product.name}"? This cannot be undone.`}
        confirmLabel={deleting ? 'Deleting…' : 'Delete'}
        danger
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </article>
  );
}
