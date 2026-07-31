// Curated, verified Pexels photo IDs of women wearing sarees, hand-matched to
// each product's colourway/style and to each category. Pexels' license is
// free for commercial use with no attribution required, so these are safe
// to use as e-commerce product imagery (unlike, say, a named celebrity's
// editorial photo, which would misrepresent an endorsement). Every ID here
// has been visually checked for properly-draped, fully-covered, studio- or
// editorial-appropriate styling — no glamour/lingerie-adjacent poses.
export function pexelsUrl(id, { w = 600, h = 800 } = {}) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
}

export const productImageIds = {
  p1: 28943579, // cream/gold traditional saree — Cream Banarasi
  p2: 32683757, // maroon saree, high-neck blouse, studio portrait — Mahogany Maroon Banarasi
  p3: 35108804, // rose-pink saree, studio portrait — Magenta Pink Patola
  p4: 19600007, // purple/blue kanjivaram-style studio portrait — Wine Purple Kanjivaram
  p5: 37054350, // gold saree, high-neck blouse, studio portrait — Grand Golden Banarasi
  p6: 36041215, // green & gold saree — Emerald Green Kanjivaram
  p7: 34532682, // pink saree outdoors — Peach Blush Organza
  p8: 35568206, // black sequin saree, studio portrait — Midnight Blue Sequin
  p9: 17184874, // simple sari portrait — Ivory Chanderi Cotton
  p10: 35108817, // rose-pink saree, studio portrait — Rani Pink Kanjivaram
  p11: 24235344, // green saree — Sea Green Patola
  p12: 34211602, // red saree outdoors — Coral Red Organza
  p13: 15384798, // yellow sari, red blouse — Mustard Yellow Cotton
  p14: 27575104, // traditional saree with jewellery — Royal Purple Banarasi
};

export const categoryImageIds = {
  bestsellers: 13192074,
  'new-arrivals': 34155081,
  kanjivaram: 28943531,
  banarasi: 28943617,
  patola: 9419023,
  organza: 37054322, // cream/gold sheer-weave saree, studio portrait
  'party-wear': 33616291, // dark studio portrait, evening-wear styling
  cotton: 2784078,
};

export const heroImageId = 34060812; // teal saree, maroon/gold border, gold jewellery close-up
export const promoImageId = 36951188;
