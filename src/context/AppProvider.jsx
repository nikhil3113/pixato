/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useState } from "react";
import { AppContext } from "./app-context";

const THEME_KEY = "pixato:theme";
const FAVORITES_KEY = "pixato:favorites";
const RECENT_KEY = "pixato:recent-searches";
const MAX_RECENT = 8;

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function readTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // storage may be unavailable (private mode)
  }
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState(readTheme);
  const [favorites, setFavorites] = useState(() => {
    const stored = readJson(FAVORITES_KEY, []);
    return Array.isArray(stored) ? stored.filter((item) => item && item.id !== undefined) : [];
  });
  const [recentSearches, setRecentSearches] = useState(() => {
    const stored = readJson(RECENT_KEY, []);
    return Array.isArray(stored)
      ? stored.filter((item) => typeof item === "string" && item.trim() !== "")
      : [];
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(recentSearches));
    } catch {
      // ignore storage errors
    }
  }, [recentSearches]);

  // Keep tabs in sync when storage changes elsewhere.
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === THEME_KEY && (event.newValue === "light" || event.newValue === "dark")) {
        setTheme(event.newValue);
      }
      if (event.key === FAVORITES_KEY) {
        const stored = readJson(FAVORITES_KEY, []);
        setFavorites(Array.isArray(stored) ? stored.filter((item) => item && item.id !== undefined) : []);
      }
      if (event.key === RECENT_KEY) {
        const stored = readJson(RECENT_KEY, []);
        setRecentSearches(Array.isArray(stored) ? stored.filter((item) => typeof item === "string") : []);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }, []);

  const isFavorite = useCallback(
    (id) => favorites.some((item) => String(item.id) === String(id)),
    [favorites]
  );

  const toggleFavorite = useCallback(
    (photo) => {
      if (!photo || photo.id === undefined) return false;
      const exists = favorites.some((item) => String(item.id) === String(photo.id));
      if (exists) {
        setFavorites((prev) => prev.filter((item) => String(item.id) !== String(photo.id)));
      } else {
        setFavorites((prev) => [photo, ...prev.filter((item) => String(item.id) !== String(photo.id))]);
      }
      return !exists;
    },
    [favorites]
  );

  const clearFavorites = useCallback(() => setFavorites([]), []);

  const addRecentSearch = useCallback((term) => {
    const cleaned = (term || "").trim();
    if (!cleaned) return;
    setRecentSearches((prev) =>
      [cleaned, ...prev.filter((item) => item.toLowerCase() !== cleaned.toLowerCase())].slice(
        0,
        MAX_RECENT
      )
    );
  }, []);

  const removeRecentSearch = useCallback((term) => {
    setRecentSearches((prev) => prev.filter((item) => item.toLowerCase() !== term.toLowerCase()));
  }, []);

  const clearRecentSearches = useCallback(() => setRecentSearches([]), []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      favorites,
      isFavorite,
      toggleFavorite,
      clearFavorites,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
    }),
    [
      theme,
      toggleTheme,
      favorites,
      isFavorite,
      toggleFavorite,
      clearFavorites,
      recentSearches,
      addRecentSearch,
      removeRecentSearch,
      clearRecentSearches,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
