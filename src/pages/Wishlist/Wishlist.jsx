import { Link } from 'react-router-dom';
import SareeSwatch from '../../components/SareeSwatch/SareeSwatch';
import { HeartIcon } from '../../components/icons';
import { useCart } from '../../context/useCart';
import { useWishlist } from '../../context/useWishlist';
import './Wishlist.css';

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="container wishlist-empty">
        <span className="wishlist-empty-icon">
          <HeartIcon />
        </span>
        <h1>Your Wishlist is Empty</h1>
        <p>Save sarees you love here and pick up right where you left off.</p>
        <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container wishlist-page">
      <h1>Your Wishlist</h1>
      <p className="wishlist-subtitle">{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>

      <ul className="wishlist-items">
        {items.map((item) => (
          <li key={item.id} className="wishlist-item">
            <Link to={`/product/${item.id}`} className="wishlist-item-media">
              <SareeSwatch id={item.id} label={item.name} image={item.image} />
            </Link>
            <div className="wishlist-item-info">
              <Link to={`/product/${item.id}`} className="wishlist-item-name">
                {item.name}
              </Link>
              <p className="wishlist-item-fabric">{item.fabric}</p>
              <span className="wishlist-item-price">₹ {item.price.toLocaleString('en-IN')}</span>
              {item.mrp > item.price && (
                <span className="wishlist-item-mrp">MRP ₹ {item.mrp.toLocaleString('en-IN')}</span>
              )}
              <div className="wishlist-item-actions">
                <button
                  type="button"
                  className="btn btn-primary wishlist-move-btn"
                  onClick={() => {
                    addToCart(item);
                    removeFromWishlist(item.id);
                  }}
                >
                  Move to Bag
                </button>
                <button
                  type="button"
                  className="wishlist-remove-btn"
                  onClick={() => removeFromWishlist(item.id)}
                  aria-label={`Remove ${item.name} from wishlist`}
                >
                  <HeartIcon filled />
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Link to="/shop" className="continue-link">Continue Shopping</Link>
    </div>
  );
}
