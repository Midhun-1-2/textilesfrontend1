import { apiFetch } from './client';

export const listWishlist = () => apiFetch('/wishlist/');

export const addToWishlist = (productId) => apiFetch('/wishlist/', { method: 'POST', body: { product_id: productId } });

export const removeFromWishlist = (productId) => apiFetch(`/wishlist/${productId}/`, { method: 'DELETE' });
