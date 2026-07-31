import { TruckIcon, ShieldIcon, LoomIcon, ReturnIcon } from '../icons';
import CornerFlourish from '../CornerFlourish/CornerFlourish';
import './TrustStrip.css';

const items = [
  { icon: TruckIcon, title: 'Free Shipping', text: 'On orders above ₹1,999' },
  { icon: ReturnIcon, title: 'Easy Returns', text: '7-day hassle-free returns' },
  { icon: LoomIcon, title: 'Handwoven', text: 'Sourced from master weavers' },
  { icon: ShieldIcon, title: 'Secure Payments', text: '100% secure checkout' },
];

export default function TrustStrip() {
  return (
    <div className="trust-strip">
      <CornerFlourish className="trust-corner trust-corner-bl" />
      <CornerFlourish className="trust-corner trust-corner-br" />
      <div className="container trust-strip-inner">
        {items.map(({ icon: Icon, title, text }) => (
          <div key={title} className="trust-item">
            <span className="trust-icon-circle">
              <Icon className="trust-icon" />
            </span>
            <div>
              <p className="trust-title">{title}</p>
              <p className="trust-text">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
