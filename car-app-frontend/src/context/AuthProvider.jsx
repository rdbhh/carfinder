import { useCallback, useEffect, useMemo, useState } from "react";
import * as api from "../services/api";
import { AuthContext } from "./auth";

/**
 * Knows who is logged in. The session token is kept by services/api.js;
 * `loading` is true while a saved token is being checked after a page load.
 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(api.getToken()));

  useEffect(() => {
    // the server refused our token (expired, or logged out by a password reset)
    api.onSessionEnded(() => setUser(null));

    if (!api.getToken()) return;
    api.getMe()
      .then(setUser)
      .catch(() => { /* expired token is cleared by api.js; if offline, stay logged out for now */ })
      .finally(() => setLoading(false));
  }, []);

  const start = useCallback(({ token, user: account }) => {
    api.setToken(token);
    setUser(account);
    return account;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login: (values) => api.login(values).then(start),
      register: (values) => api.register(values).then(start),
      logout: async () => {
        // log out here even when the server can't be reached
        await api.logout().catch(() => {});
        api.setToken(null);
        setUser(null);
      },
    }),
    [user, loading, start]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
