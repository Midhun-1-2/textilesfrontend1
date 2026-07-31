import { apiFetch } from './client';

export const listProducts = () => apiFetch('/products/', { auth: false });

export const getProduct = (id) => apiFetch(`/products/${id}/`, { auth: false });

export const createProduct = (formData) => apiFetch('/products/', { method: 'POST', body: formData });

export const updateProduct = (id, formData) => apiFetch(`/products/${id}/`, { method: 'PATCH', body: formData });

export const deleteProduct = (id) => apiFetch(`/products/${id}/`, { method: 'DELETE' });
