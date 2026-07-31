import { useCallback, useEffect, useState } from 'react';
import * as authApi from '../api/auth';
import { clearTokens, getAccessToken, setTokens } from '../api/client';
import { AuthContext } from './auth-context.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      if (getAccessToken()) {
        try {
          const me = await authApi.fetchMe();
          if (!cancelled) setUser(me);
        } catch {
          clearTokens();
        }
      }
      if (!cancelled) setInitializing(false);
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Called once the backend hands back JWT tokens + the user profile —
  // after first-time MPIN setup or a returning MPIN login.
  const completeAuth = useCallback((data) => {
    setTokens({ access: data.access, refresh: data.refresh });
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      /* token may already be expired/blacklisted — clear local state regardless */
    }
    clearTokens();
    setUser(null);
  }, []);

  // Called after a successful profile edit so the header/sidebar greeting
  // and any other consumer of `user` reflect the change immediately.
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  const value = {
    user,
    initializing,
    isAuthenticated: Boolean(user),
    completeAuth,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
