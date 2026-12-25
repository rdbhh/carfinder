import { useCallback, useMemo } from "react";
import { useStoredIds } from "../hooks/useStoredIds";
import { CompareContext, MAX_COMPARE } from "./compare";

/** Keeps the ids of the cars picked for the compare page, at most MAX_COMPARE. */
export default function CompareProvider({ children }) {
  const [compared, setCompared] = useStoredIds("compare");

  const toggleCompare = useCallback(
    (id) =>
      setCompared((prev) => {
        if (prev.includes(id)) return prev.filter((other) => other !== id);
        return prev.length < MAX_COMPARE ? [...prev, id] : prev;
      }),
    [setCompared]
  );

  const removeCompared = useCallback(
    (ids) => setCompared((prev) => prev.filter((id) => !ids.includes(id))),
    [setCompared]
  );

  const clearCompared = useCallback(() => setCompared([]), [setCompared]);

  const value = useMemo(
    () => ({
      compared,
      count: compared.length,
      isFull: compared.length >= MAX_COMPARE,
      isCompared: (id) => compared.includes(id),
      toggleCompare,
      removeCompared,
      clearCompared,
    }),
    [compared, toggleCompare, removeCompared, clearCompared]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}
