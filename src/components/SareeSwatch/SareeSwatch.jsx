import { productImageIds, categoryImageIds, pexelsUrl, heroImageId } from '../../data/productImages';
import './SareeSwatch.css';

// Real photography of models wearing sarees, hand-matched per product/category
// (see src/data/productImages.js). id is a product id (e.g. "p3") or a
// category slug (e.g. "kanjivaram") — falls back to a neutral default photo
// for anything unmapped.
export default function SareeSwatch({ id = 'x', className, label }) {
  const photoId = productImageIds[id] || categoryImageIds[id] || heroImageId;

  return (
    <span className={`saree-photo ${className || ''}`} role="img" aria-label={label || 'Model wearing a saree'}>
      <img src={pexelsUrl(photoId)} alt="" loading="lazy" />
    </span>
  );
}
