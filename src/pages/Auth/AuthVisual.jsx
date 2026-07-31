import CornerFlourish from '../../components/CornerFlourish/CornerFlourish';
import { pexelsUrl, productImageIds } from '../../data/productImages';

// A portrait dedicated to the auth pages — distinct from the homepage hero
// so sign-in/sign-up don't feel like a re-skinned homepage.
const AUTH_IMAGE_ID = productImageIds.p5; // Grand Golden Banarasi, high-neck blouse studio portrait

export default function AuthVisual({ heading, tagline }) {
  return (
    <div className="auth-visual">
      <div
        className="auth-visual-bg"
        style={{ backgroundImage: `url(${pexelsUrl(AUTH_IMAGE_ID, { w: 900, h: 1200 })})` }}
      />
      <div className="auth-visual-overlay" />
      <CornerFlourish className="auth-visual-corner" />
      <div className="auth-visual-content">
        <span className="auth-visual-brand">Niya Collections</span>
        <h2>{heading}</h2>
        <p>{tagline}</p>
      </div>
    </div>
  );
}
