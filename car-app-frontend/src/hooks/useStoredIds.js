import { useEffect, useState } from "react";

const readStored = (storageKey) => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    // older versions saved a full copy of each car: keep only its id
    return Array.isArray(saved) ? saved.map((f) => f?.id ?? f).filter(Number.isInteger) : [];
  } catch {
    return [];
  }
};

/** Like useState for a list of car ids, but remembered in the browser. */
export function useStoredIds(storageKey) {
  // Lazy initial state: reads localStorage once, before the first render
  const [ids, setIds] = useState(() => readStored(storageKey));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      /* storage full or blocked: the list just won't persist */
    }
  }, [storageKey, ids]);

  return [ids, setIds];
}
