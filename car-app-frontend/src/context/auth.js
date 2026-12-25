import { createContext, useContext } from "react";

export const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

/** Where each kind of account lands after logging in. */
export const homeFor = (user) => ({ admin: "/admin", seller: "/my-cars" })[user.role] || "/cars";
