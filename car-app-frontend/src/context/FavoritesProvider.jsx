import { useMemo, useCallback } from "react";
import { useStoredIds } from "../hooks/useStoredIds";
import { FavoritesContext } from "./favorites";

/** Keeps the ids of the favourite cars in one place so every page (and the navbar badge) stays in sync. */
export default function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useStoredIds("favorites");

  const toggleFavorite = useCallback((model) => {
    setFavorites((prev) =>
      prev.includes(model.id) ? prev.filter((id) => id !== model.id) : [...prev, model.id]
    );
  }, [setFavorites]);

  /** Forget cars that no longer exist. */
  const removeFavorites = useCallback(
    (ids) => setFavorites((prev) => prev.filter((id) => !ids.includes(id))),
    [setFavorites]
  );

  const clearFavorites = useCallback(() => setFavorites([]), [setFavorites]);

  const value = useMemo(
    () => ({
      favorites,
      count: favorites.length,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      removeFavorites,
      clearFavorites,
    }),
    [favorites, toggleFavorite, removeFavorites, clearFavorites]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
