import { apiFetch } from './client';

export const listCategories = () => apiFetch('/categories/', { auth: false });
export const createCategory = (payload) => apiFetch('/categories/', { method: 'POST', body: payload });
export const updateCategory = (id, payload) => apiFetch(`/categories/${id}/`, { method: 'PATCH', body: payload });
export const deleteCategory = (id) => apiFetch(`/categories/${id}/`, { method: 'DELETE' });

export const listSections = () => apiFetch('/sections/', { auth: false });
export const createSection = (payload) => apiFetch('/sections/', { method: 'POST', body: payload });
export const updateSection = (id, payload) => apiFetch(`/sections/${id}/`, { method: 'PATCH', body: payload });
export const deleteSection = (id) => apiFetch(`/sections/${id}/`, { method: 'DELETE' });

export const listAnnouncements = () => apiFetch('/announcements/', { auth: false });
export const createAnnouncement = (payload) => apiFetch('/announcements/', { method: 'POST', body: payload });
export const updateAnnouncement = (id, payload) =>
  apiFetch(`/announcements/${id}/`, { method: 'PATCH', body: payload });
export const deleteAnnouncement = (id) => apiFetch(`/announcements/${id}/`, { method: 'DELETE' });

export const listHeroSlides = () => apiFetch('/hero-slides/', { auth: false });
export const createHeroSlide = (payload) => apiFetch('/hero-slides/', { method: 'POST', body: payload });
export const updateHeroSlide = (id, payload) => apiFetch(`/hero-slides/${id}/`, { method: 'PATCH', body: payload });
export const deleteHeroSlide = (id) => apiFetch(`/hero-slides/${id}/`, { method: 'DELETE' });

export const listPromoBanners = () => apiFetch('/promo-banners/', { auth: false });
export const createPromoBanner = (payload) => apiFetch('/promo-banners/', { method: 'POST', body: payload });
export const updatePromoBanner = (id, payload) =>
  apiFetch(`/promo-banners/${id}/`, { method: 'PATCH', body: payload });
