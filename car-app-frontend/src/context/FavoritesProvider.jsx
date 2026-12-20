import { useEffect, useMemo, useState, useCallback } from "react";
import { FavoritesContext } from "./favorites";

const STORAGE_KEY = "favorites";

const readStored = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

/** Keeps the favourite cars in one place so every page (and the navbar badge) stays in sync. */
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
      prev.some((f) => f.id === model.id)
        ? prev.filter((f) => f.id !== model.id)
        : [...prev, model]
    );
  }, []);

  const clearFavorites = useCallback(() => setFavorites([]), []);

  const value = useMemo(
    () => ({
      favorites,
      count: favorites.length,
      isFavorite: (id) => favorites.some((f) => f.id === id),
      toggleFavorite,
      clearFavorites,
    }),
    [favorites, toggleFavorite, clearFavorites]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
