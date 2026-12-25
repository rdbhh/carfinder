import { createContext, useContext } from "react";

export const MAX_COMPARE = 3;

export const CompareContext = createContext(null);

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare must be used inside <CompareProvider>");
  return ctx;
}
