import { useEffect, useState } from 'react';
import { listCategories } from '../api/catalog';
import { listProducts } from '../api/products';
import { products as staticProducts } from '../data/products';
import { subscribeCatalog } from '../lib/catalogBus';

export function mapBackendProduct(p) {
  return {
    id: `b${p.id}`,
    backendId: p.id,
    name: p.name,
    category: p.category,
    tags: p.sections || [],
    price: Number(p.price),
    mrp: Number(p.mrp),
    fabric: p.fabric,
    colors: p.colors ? p.colors.split(',').map((c) => c.trim()).filter(Boolean) : [],
    quantity: p.quantity,
    image: p.image,
  };
}

// Merges the curated demo catalog with real, admin-added products so the
// storefront shows both without touching the static data file. Also hides
// products (static or real) whose category has been deactivated in Category
// Master — category is the structural home a product must belong to;
// sections are just promotional groupings and don't gate visibility this way.
export function useProducts() {
  const [backendProducts, setBackendProducts] = useState([]);
  const [activeCategorySlugs, setActiveCategorySlugs] = useState(null);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => subscribeCatalog(() => setRefreshIndex((n) => n + 1)), []);

  useEffect(() => {
    let cancelled = false;
    listProducts()
      .then((data) => {
        if (!cancelled) setBackendProducts(data.map(mapBackendProduct));
      })
      .catch(() => {
        /* storefront still works with the static catalog if this fails */
      });
    listCategories()
      .then((data) => {
        if (!cancelled) setActiveCategorySlugs(new Set(data.filter((c) => c.is_active).map((c) => c.slug)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [refreshIndex]);

  // Real, admin-added products go first so they aren't pushed past any
  // per-section slice() limit by the (fixed-size) static demo catalog.
  const merged = [...backendProducts, ...staticProducts];
  if (!activeCategorySlugs) return merged;
  return merged.filter((p) => activeCategorySlugs.has(p.category));
}

export function useProductsByCategory(slug) {
  const allProducts = useProducts();
  if (!slug || slug === 'all') return allProducts;
  return allProducts.filter((p) => p.category === slug || p.tags.includes(slug));
}

export function useProductById(id) {
  const allProducts = useProducts();
  return allProducts.find((p) => p.id === id);
}
