export const categories = [
  { slug: 'bestsellers', label: 'Bestsellers' },
  { slug: 'new-arrivals', label: 'New Arrivals' },
  { slug: 'kanjivaram', label: 'Kanjivaram' },
  { slug: 'banarasi', label: 'Banarasi' },
  { slug: 'patola', label: 'Patola' },
  { slug: 'organza', label: 'Organza' },
  { slug: 'party-wear', label: 'Party Wear' },
  { slug: 'cotton', label: 'Cotton' },
];

// The demo catalog has been retired — every product now comes from the
// backend (real photography, admin-managed). Kept as an empty array so
// existing imports/merges in useProducts.js keep working untouched.
export const products = [];

export function getProductById(id) {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(slug) {
  if (!slug || slug === 'all') return products;
  return products.filter((p) => p.category === slug || p.tags.includes(slug));
}
