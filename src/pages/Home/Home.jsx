import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryScroller from '../../components/CategoryScroller/CategoryScroller';
import ProductCard from '../../components/ProductCard/ProductCard';
import PromoBanner from '../../components/PromoBanner/PromoBanner';
import TrustStrip from '../../components/TrustStrip/TrustStrip';
import DrapeArt from '../../components/DrapeArt/DrapeArt';
import Reveal from '../../components/Reveal/Reveal';
import CornerFlourish from '../../components/CornerFlourish/CornerFlourish';
import { ArrowRightIcon, ChevronLeft, ChevronRight } from '../../components/icons';
import { useAuth } from '../../context/useAuth';
import { useHeroSlides } from '../../hooks/useHeroSlides';
import { usePromoBanners } from '../../hooks/usePromoBanners';
import { useProductsByCategory } from '../../hooks/useProducts';
import { useSections } from '../../hooks/useSections';
import { heroImageId } from '../../data/productImages';
import './Home.css';

const HERO_INTERVAL_MS = 5000;

const SECTION_COPY = {
  bestsellers: { eyebrow: 'Loved by Thousands', blurb: 'Our most gifted, most re-ordered weaves.', limit: 8 },
  'new-arrivals': { eyebrow: 'Fresh off the Loom', blurb: '', limit: 4 },
};

function SectionBlock({ section, isAdmin }) {
  const products = useProductsByCategory(section.slug).slice(0, SECTION_COPY[section.slug]?.limit ?? 8);
  const copy = SECTION_COPY[section.slug] || { eyebrow: 'Handpicked', blurb: '' };

  if (products.length === 0) return null;

  return (
    <section className="section home-dynamic-section">
      <CornerFlourish className="section-corner section-corner-tl" />
      <CornerFlourish className="section-corner section-corner-tr" />
      <div className="container">
        <div className="section-head-row">
          <Reveal className="section-head">
            <span className="eyebrow">{copy.eyebrow}</span>
            <h2>{section.name}</h2>
            {copy.blurb && <p>{copy.blurb}</p>}
          </Reveal>
          {isAdmin && (
            <Link to="/admin/sections" className="section-edit-link">
              Edit Section
            </Link>
          )}
        </div>
        <div className="product-grid">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 60}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
        <div className="section-cta">
          <Link to={`/shop/${section.slug}`} className="btn btn-outline">View All {section.name}</Link>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const isAdmin = Boolean(isAuthenticated && user?.is_staff);
  const sections = useSections().filter((s) => s.is_active && s.show_in_home);
  const heroSlides = useHeroSlides().filter((s) => s.is_active);
  const promoBanner = usePromoBanners().find((b) => b.is_active);
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => {
    if (heroIndex >= heroSlides.length) setHeroIndex(0);
  }, [heroSlides.length, heroIndex]);

  useEffect(() => {
    if (heroSlides.length < 2) return undefined;
    const timer = setInterval(() => {
      setHeroIndex((i) => (i + 1) % heroSlides.length);
    }, HERO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  function goToPrevSlide() {
    setHeroIndex((i) => (i - 1 + heroSlides.length) % heroSlides.length);
  }

  function goToNextSlide() {
    setHeroIndex((i) => (i + 1) % heroSlides.length);
  }

  return (
    <div className="home">
      <section className="hero">
        {heroSlides.length > 0 ? (
          heroSlides.map((slide, i) => (
            <img
              key={slide.id}
              src={slide.image}
              alt=""
              aria-hidden="true"
              className={`hero-photo hero-slide-photo ${i === heroIndex ? 'active' : ''}`}
            />
          ))
        ) : (
          <DrapeArt photoId={heroImageId} className="hero-photo" />
        )}
        <div className="hero-inner">
          <div className="hero-eyebrow-block hero-anim" style={{ '--d': '0s' }}>
            <span className="eyebrow hero-eyebrow">Handwoven Since Generations</span>
            <span className="hero-eyebrow-divider" aria-hidden="true">
              <span className="hero-eyebrow-line" />
              <span className="hero-eyebrow-flower">✻</span>
              <span className="hero-eyebrow-line" />
            </span>
          </div>
          <h1 className="hero-title hero-anim" style={{ '--d': '0.08s' }}>
            Sarees Woven <em>with Story</em>
          </h1>
          <p className="hero-subtitle hero-anim" style={{ '--d': '0.16s' }}>
            Discover Banarasi silks, Kanjivarams and Patolas, handpicked from India&rsquo;s
            finest weaving clusters.
          </p>
          <div className="hero-actions hero-anim" style={{ '--d': '0.24s' }}>
            <Link to="/shop/bestsellers" className="btn btn-primary hero-btn-primary">
              Shop Bestsellers <ArrowRightIcon />
            </Link>
            <Link to="/shop" className="btn btn-outline hero-outline">
              Explore Collections <ArrowRightIcon />
            </Link>
          </div>
        </div>
        <div className="hero-drape" aria-hidden="true" />
        <CornerFlourish className="hero-corner hero-corner-tl" />
        <CornerFlourish className="hero-corner hero-corner-br" />

        {isAdmin && (
          <div className="hero-admin-actions">
            <Link to="/admin/hero" className="hero-admin-btn">
              Edit
            </Link>
          </div>
        )}

        {heroSlides.length > 1 && (
          <>
            <button type="button" className="hero-arrow hero-arrow-left" aria-label="Previous" onClick={goToPrevSlide}>
              <ChevronLeft />
            </button>
            <button type="button" className="hero-arrow hero-arrow-right" aria-label="Next" onClick={goToNextSlide}>
              <ChevronRight />
            </button>
            <div className="hero-dots">
              {heroSlides.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`hero-dot ${i === heroIndex ? 'hero-dot-active' : ''}`}
                  aria-label={`Show slide ${i + 1}`}
                  onClick={() => setHeroIndex(i)}
                />
              ))}
            </div>
          </>
        )}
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

      {sections.flatMap((section, idx) => {
        const nodes = [<SectionBlock key={section.slug} section={section} isAdmin={isAdmin} />];
        if (idx === 0) {
          nodes.push(
            <section className="section promo-section" key="promo-banner">
              <div className="container">
                <Reveal>
                  {/* Once a real banner row exists, show exactly what's been set —
                      including intentionally-blank optional fields — rather than
                      patching gaps with the old hardcoded demo copy. */}
                  <PromoBanner
                    eyebrow={promoBanner ? promoBanner.eyebrow : 'Wedding Edit'}
                    title={promoBanner ? promoBanner.title : 'The Kanjivaram Grace'}
                    subtitle={
                      promoBanner
                        ? promoBanner.subtitle
                        : 'Rich silk, gleaming zari and hand-finished borders — dressed for the big day.'
                    }
                    cta={promoBanner ? promoBanner.cta_label : 'Shop Kanjivaram'}
                    to={promoBanner ? promoBanner.cta_link : '/shop/kanjivaram'}
                    image={promoBanner?.image}
                    showButton={promoBanner ? promoBanner.show_button : true}
                    align="center"
                    isAdmin={isAdmin}
                  />
                </Reveal>
              </div>
            </section>
          );
        }
        return nodes;
      })}
    </div>
  );
}
