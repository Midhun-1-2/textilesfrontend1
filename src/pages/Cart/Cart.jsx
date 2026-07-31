import { Link } from 'react-router-dom';
import SareeSwatch from '../../components/SareeSwatch/SareeSwatch';
import { TrashIcon } from '../../components/icons';
import { useCart } from '../../context/useCart';
import './Cart.css';

export default function Cart() {
  const { items, removeFromCart, updateQty, cartTotal } = useCart();
  const shipping = cartTotal >= 1999 || cartTotal === 0 ? 0 : 149;

  if (items.length === 0) {
    return (
      <div className="container cart-empty">
        <h1>Your Bag is Empty</h1>
        <p>Looks like you haven&rsquo;t added any sarees yet.</p>
        <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <h1>Your Bag</h1>
      <div className="cart-layout">
        <ul className="cart-items">
          {items.map((item) => (
            <li key={`${item.id}-${item.color || 'default'}`} className="cart-item">
              <Link to={`/product/${item.id}`} className="cart-item-media">
                <SareeSwatch id={item.id} label={item.name} image={item.image} />
              </Link>
              <div className="cart-item-info">
                <Link to={`/product/${item.id}`} className="cart-item-name">
                  {item.name}
                </Link>
                <p className="cart-item-fabric">{item.fabric}</p>
                {item.color && (
                  <span className="cart-item-color">
                    Color:
                    <span className="cart-item-color-dot" style={{ background: item.color }} />
                  </span>
                )}
                <div className="cart-item-row">
                  <div className="pd-qty-stepper cart-stepper">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty - 1, item.color)}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, item.qty + 1, item.color)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <span className="cart-item-price">
                    ₹ {(item.price * item.qty).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn cart-remove"
                onClick={() => removeFromCart(item.id, item.color)}
                aria-label="Remove item"
              >
                <TrashIcon />
              </button>
            </li>
          ))}
        </ul>

        <aside className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>₹ {cartTotal.toLocaleString('en-IN')}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'Free' : `₹ ${shipping}`}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>₹ {(cartTotal + shipping).toLocaleString('en-IN')}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-block"
            onClick={() => alert('Checkout is not wired up in this template yet.')}
          >
            Checkout
          </button>
          <Link to="/shop" className="continue-link">Continue Shopping</Link>
        </aside>
      </div>
    </div>
  );
}
