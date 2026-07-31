import { apiFetch, getRefreshToken } from './client';

export const register = (payload) => apiFetch('/auth/register/', { method: 'POST', body: payload, auth: false });

export const verifyOtp = (payload) => apiFetch('/auth/verify-otp/', { method: 'POST', body: payload, auth: false });

export const resendOtp = (payload) => apiFetch('/auth/resend-otp/', { method: 'POST', body: payload, auth: false });

export const loginCheck = (phone_number) =>
  apiFetch('/auth/login/check/', { method: 'POST', body: { phone_number }, auth: false });

export const setMpin = (payload) => apiFetch('/auth/mpin/setup/', { method: 'POST', body: payload, auth: false });

export const loginMpin = (payload) => apiFetch('/auth/login/mpin/', { method: 'POST', body: payload, auth: false });

export const loginPassword = (payload) => apiFetch('/auth/login/password/', { method: 'POST', body: payload, auth: false });

export const logout = () => {
  const refresh = getRefreshToken();
  return apiFetch('/auth/logout/', { method: 'POST', body: { refresh } });
};

export const fetchMe = () => apiFetch('/auth/me/');

export const updateProfile = (payload) => apiFetch('/auth/me/', { method: 'PATCH', body: payload });
