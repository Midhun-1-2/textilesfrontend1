import { Link } from 'react-router-dom';
import CategoryScroller from '../../components/CategoryScroller/CategoryScroller';
import ProductCard from '../../components/ProductCard/ProductCard';
import PromoBanner from '../../components/PromoBanner/PromoBanner';
import TrustStrip from '../../components/TrustStrip/TrustStrip';
import DrapeArt from '../../components/DrapeArt/DrapeArt';
import Reveal from '../../components/Reveal/Reveal';
import { getProductsByCategory } from '../../data/products';
import './Home.css';

export default function Home() {
  const bestsellers = getProductsByCategory('bestsellers').slice(0, 8);
  const newArrivals = getProductsByCategory('new-arrivals').slice(0, 4);

  return (
    <div className="home">
      <section className="hero">
        <DrapeArt colors={['#4c1420', '#a97e2f']} seed="vastraa-hero" className="hero-photo" />
        <div className="hero-inner">
          <span className="eyebrow hero-eyebrow hero-anim" style={{ '--d': '0s' }}>
            Handwoven Since Generations
          </span>
          <h1 className="hero-title hero-anim" style={{ '--d': '0.08s' }}>
            Sarees Woven <em>with Story</em>
          </h1>
          <p className="hero-subtitle hero-anim" style={{ '--d': '0.16s' }}>
            Discover Banarasi silks, Kanjivarams and Patolas, handpicked from India&rsquo;s
            finest weaving clusters.
          </p>
          <div className="hero-actions hero-anim" style={{ '--d': '0.24s' }}>
            <Link to="/shop/bestsellers" className="btn btn-primary">Shop Bestsellers</Link>
            <Link to="/shop" className="btn btn-outline hero-outline">Explore Collections</Link>
          </div>
        </div>
        <div className="hero-drape" aria-hidden="true" />
      </section>

      <Reveal as="section" className="section category-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Shop By Weave</span>
            <h2>Find Your Drape</h2>
          </div>
          <CategoryScroller className="grid" />
        </div>
      </Reveal>

      <TrustStrip />

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Loved by Thousands</span>
            <h2>Bestsellers</h2>
            <p>Our most gifted, most re-ordered weaves.</p>
          </Reveal>
          <div className="product-grid">
            {bestsellers.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 60}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
          <div className="section-cta">
            <Link to="/shop/bestsellers" className="btn btn-outline">View All Bestsellers</Link>
          </div>
        </div>
      </section>

      <section className="section promo-section">
        <div className="container">
          <Reveal>
            <PromoBanner
              eyebrow="Wedding Edit"
              title="The Kanjivaram Grace"
              subtitle="Rich silk, gleaming zari and hand-finished borders — dressed for the big day."
              cta="Shop Kanjivaram"
              to="/shop/kanjivaram"
              colors={['#4c1420', '#8a5f22']}
            />
          </Reveal>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">Fresh off the Loom</span>
            <h2>New Arrivals</h2>
          </Reveal>
          <div className="product-grid product-grid-4">
            {newArrivals.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 60}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Reveal as="section" className="section newsletter-section">
        <div className="container newsletter-inner">
          <h2>Join the Vastraa Circle</h2>
          <p>Festive edits, weaver stories and early access — straight to your inbox.</p>
          <form className="newsletter-form-home" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Enter your email" required />
            <button type="submit" className="btn btn-primary">Subscribe</button>
          </form>
        </div>
      </Reveal>
    </div>
  );
}
