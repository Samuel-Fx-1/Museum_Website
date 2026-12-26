import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'museum.bookmarks';
const BookmarksContext = createContext(null);

function readStoredBookmarks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((slug) => typeof slug === 'string' && slug.length > 0);
  } catch {
    return [];
  }
}

function writeStoredBookmarks(slugs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Private mode or full storage: bookmarks still work for this visit.
  }
}

export function BookmarksProvider({ children }) {
  const [bookmarks, setBookmarks] = useState(readStoredBookmarks);

  // Keep several open tabs in step with the same browser storage.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === STORAGE_KEY) setBookmarks(readStoredBookmarks());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggleBookmark = useCallback((slug) => {
    if (!slug) return;
    setBookmarks((previous) => {
      const next = previous.includes(slug)
        ? previous.filter((item) => item !== slug)
        : [...previous, slug];
      writeStoredBookmarks(next);
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (slug) => bookmarks.includes(slug),
    [bookmarks],
  );

  const value = useMemo(
    () => ({ bookmarks, toggleBookmark, isBookmarked }),
    [bookmarks, toggleBookmark, isBookmarked],
  );

  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

export function useBookmarks() {
  const context = useContext(BookmarksContext);
  if (!context) {
    throw new Error('useBookmarks must be used inside BookmarksProvider');
  }
  return context;
}
