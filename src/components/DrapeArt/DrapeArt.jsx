import { pexelsUrl } from '../../data/productImages';
import './DrapeArt.css';

// Large-format photo panel for hero/promo banners — real photography of a
// model wearing a saree (see src/data/productImages.js for the curated ID).
export default function DrapeArt({ photoId, className }) {
  return (
    <img
      className={`drape-art ${className || ''}`}
      src={pexelsUrl(photoId, { w: 1600, h: 900 })}
      alt=""
      aria-hidden="true"
    />
  );
}
