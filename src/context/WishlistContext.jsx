import { useCallback, useEffect, useMemo, useState } from 'react';
import * as wishlistApi from '../api/wishlist';
import { mapBackendProduct } from '../hooks/useProducts';
import { useAuth } from './useAuth';
import { WishlistContext } from './wishlist-context.js';

export function WishlistProvider({ children }) {
  const { isAuthenticated, initializing } = useAuth();
  const [items, setItems] = useState([]);

  // Signed-in users' wishlists are backed by the server, so they survive a
  // refresh; guests get a local-only, unpersisted wishlist (there's no
  // account to persist it against).
  useEffect(() => {
    if (initializing) return undefined;
    if (!isAuthenticated) {
      // Clear out the previous user's fetched wishlist on logout so it
      // doesn't linger for the next guest/user in this tab.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems([]);
      return undefined;
    }
    let cancelled = false;
    wishlistApi
      .listWishlist()
      .then((rows) => {
        if (!cancelled) setItems(rows.map((row) => mapBackendProduct(row.product)));
      })
      .catch(() => {
        /* wishlist page/heart buttons still work locally if this fails */
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, initializing]);

  const toggleWishlist = useCallback(
    (product) => {
      setItems((prev) => {
        const alreadyIn = prev.some((i) => i.id === product.id);
        if (isAuthenticated && product.backendId) {
          const request = alreadyIn
            ? wishlistApi.removeFromWishlist(product.backendId)
            : wishlistApi.addToWishlist(product.backendId);
          request.catch(() => {});
        }
        return alreadyIn ? prev.filter((i) => i.id !== product.id) : [...prev, product];
      });
    },
    [isAuthenticated]
  );

  const removeFromWishlist = useCallback(
    (id) => {
      setItems((prev) => {
        const item = prev.find((i) => i.id === id);
        if (isAuthenticated && item?.backendId) {
          wishlistApi.removeFromWishlist(item.backendId).catch(() => {});
        }
        return prev.filter((i) => i.id !== id);
      });
    },
    [isAuthenticated]
  );

  function isWishlisted(id) {
    return items.some((i) => i.id === id);
  }

  const wishlistCount = useMemo(() => items.length, [items]);

  const value = { items, toggleWishlist, removeFromWishlist, isWishlisted, wishlistCount };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
