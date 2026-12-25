import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStoredIds } from "../hooks/useStoredIds";
import * as api from "../services/api";
import { useAuth } from "./auth";
import { FavoritesContext } from "./favorites";

const without = (list, ids) => list.filter((id) => !ids.includes(id));

/**
 * Keeps the ids of the favourite cars in one place so every page (and the navbar badge) stays in sync.
 *
 * Logged out, they are saved in this browser. Logged in, they are saved in the account:
 * the browser's list is moved into the account at login, then emptied, so it can't end up
 * in someone else's account on a shared computer.
 */
export default function FavoritesProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [guest, setGuest] = useStoredIds("favorites");
  const [account, setAccount] = useState({ user: null, ids: [] });
  const [failure, setFailure] = useState({ user: null, message: "" });
  const [attempt, setAttempt] = useState(0);
  const queue = useRef(Promise.resolve());

  // every login creates a new `user` object, so an earlier login's list is never reused
  const synced = Boolean(user) && account.user === user;
  const favorites = synced ? account.ids : guest;
  const error = user && !synced && failure.user === user ? failure.message : "";

  // Hearts tapped before the account's list has arrived go in `guest`, which runs this again
  useEffect(() => {
    if (!user || synced) return;
    let cancelled = false;

    (guest.length > 0 ? api.addFavorites(guest) : api.getFavorites())
      .then((ids) => {
        if (cancelled) return;
        setAccount({ user, ids });
        setGuest([]);
      })
      .catch((err) => {
        if (!cancelled) setFailure({ user, message: err.message });
      });

    return () => {
      cancelled = true;
    };
  }, [user, synced, guest, setGuest, attempt]);

  /** Show the change right away, save it to the account, and undo it if that fails. */
  const saveToAccount = useCallback((change, undo, send) => {
    const edit = (fn) => setAccount((prev) => (prev.user === user ? { user, ids: fn(prev.ids) } : prev));
    const token = api.getToken();
    edit(change);
    // one at a time, so quick taps on the same heart reach the server in order
    queue.current = queue.current
      .then(() => (api.getToken() === token ? send() : null))
      .catch(() => edit(undo));
  }, [user]);

  const toggleFavorite = useCallback(({ id }) => {
    const add = (ids) => (ids.includes(id) ? ids : [...ids, id]);
    const remove = (ids) => without(ids, [id]);
    const adding = !favorites.includes(id);
    const [change, undo] = adding ? [add, remove] : [remove, add];

    if (synced) saveToAccount(change, undo, () => (adding ? api.addFavorites([id]) : api.removeFavorite(id)));
    else setGuest(change);
  }, [favorites, synced, saveToAccount, setGuest]);

  /** Forget cars that no longer exist. The server already dropped them from the account. */
  const removeFavorites = useCallback((ids) => {
    if (synced) setAccount((prev) => ({ ...prev, ids: without(prev.ids, ids) }));
    else setGuest((prev) => without(prev, ids));
  }, [synced, setGuest]);

  const clearFavorites = useCallback(() => {
    if (synced) saveToAccount(() => [], () => favorites, api.clearFavorites);
    else setGuest([]);
  }, [favorites, synced, saveToAccount, setGuest]);

  const value = useMemo(
    () => ({
      favorites,
      count: favorites.length,
      // true until we know which list to show
      loading: authLoading || (Boolean(user) && !synced && !error),
      error,
      retry: () => {
        setFailure({ user: null, message: "" });
        setAttempt((n) => n + 1);
      },
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite,
      removeFavorites,
      clearFavorites,
    }),
    [favorites, authLoading, user, synced, error, toggleFavorite, removeFavorites, clearFavorites]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
