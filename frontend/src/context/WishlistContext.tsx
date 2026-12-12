import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

const WISHLIST_STORAGE_KEY = 'eventhub_saved_events';

interface WishlistContextValue {
  savedIds: number[];
  isSaved: (eventId: number) => boolean;
  toggleSaved: (eventId: number) => void;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

function readSavedIds(): number[] {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'number') : [];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<number[]>(() => readSavedIds());

  const toggleSaved = useCallback((eventId: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isSaved = useCallback((eventId: number) => savedIds.includes(eventId), [savedIds]);

  const value = useMemo(
    () => ({ savedIds, isSaved, toggleSaved }),
    [savedIds, isSaved, toggleSaved]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return ctx;
}
