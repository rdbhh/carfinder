import { useEffect, useMemo, useState, useCallback } from "react";
import { FavoritesContext } from "./favorites";

const STORAGE_KEY = "favorites";

const readStored = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // older versions saved a full copy of each car: keep only its id
    return Array.isArray(saved) ? saved.map((f) => f?.id ?? f).filter(Number.isInteger) : [];
  } catch {
    return [];
  }
};

/** Keeps the ids of the favourite cars in one place so every page (and the navbar badge) stays in sync. */
export default function FavoritesProvider({ children }) {
  // Lazy initial state: reads localStorage once, before the first render
  const [favorites, setFavorites] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      /* storage full or blocked: favourites just won't persist */
    }
  }, [favorites]);

  const toggleFavorite = useCallback((model) => {
    setFavorites((prev) =>
      prev.includes(model.id) ? prev.filter((id) => id !== model.id) : [...prev, model.id]
    );
  }, []);

  /** Forget cars that no longer exist. */
  const removeFavorites = useCallback(
    (ids) => setFavorites((prev) => prev.filter((id) => !ids.includes(id))),
    []
  );

  const clearFavorites = useCallback(() => setFavorites([]), []);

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
