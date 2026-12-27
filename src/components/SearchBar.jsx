/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { LuClock, LuSearch, LuX } from "react-icons/lu";
import { useApp } from "../context/app-context";

const SearchBar = ({
  value = "",
  onChange,
  onSubmit,
  placeholder = "Search free photos…",
  size = "md",
  autoFocus = false,
  enableShortcut = false,
  className = "",
}) => {
  const { recentSearches, removeRecentSearch, clearRecentSearches } = useApp();
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);
  const isLarge = size === "lg";

  // Press "/" anywhere on the page to jump into the search field.
  useEffect(() => {
    if (!enableShortcut) return undefined;

    const handleKeyDown = (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      const tagName = target?.tagName;
      if (tagName === "INPUT" || tagName === "TEXTAREA" || target?.isContentEditable) return;
      event.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enableShortcut]);

  // Close the recent-searches dropdown on outside click.
  useEffect(() => {
    if (!focused) return undefined;

    const handlePointerDown = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setFocused(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [focused]);

  const showDropdown = focused && value.trim() === "" && recentSearches.length > 0;

  const submit = (term) => {
    setFocused(false);
    inputRef.current?.blur();
    onSubmit?.(term);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submit(value.trim());
  };

  return (
    <form
      ref={wrapperRef}
      role="search"
      onSubmit={handleSubmit}
      className={`relative w-full ${className}`}
    >
      <div
        className={`flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl shadow-slate-900/[0.06] backdrop-blur-xl transition duration-200 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/15 dark:border-white/10 dark:bg-slate-900/90 dark:shadow-black/40 ${
          isLarge ? "sm:p-2" : ""
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2 pl-2.5 sm:pl-3">
          <LuSearch
            className={`shrink-0 text-slate-400 dark:text-slate-500 ${
              isLarge ? "h-5 w-5 sm:h-[22px] sm:w-[22px]" : "h-5 w-5"
            }`}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(event) => onChange?.(event.target.value)}
            onFocus={() => setFocused(true)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setFocused(false);
                inputRef.current?.blur();
              }
            }}
            placeholder={placeholder}
            autoFocus={autoFocus}
            aria-label="Search photos"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="search"
            className={`min-w-0 flex-1 border-0 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500 ${
              isLarge
                ? "h-11 text-base sm:h-12 sm:text-lg"
                : "h-10 text-[15px] sm:text-base"
            }`}
          />
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange?.("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : enableShortcut ? (
            <kbd className="mr-1 hidden select-none rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-sans text-[11px] font-semibold text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-500 sm:block">
              /
            </kbd>
          ) : null}
        </div>

        <button
          type="submit"
          aria-label="Search"
          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 font-semibold text-white shadow-glow transition duration-200 hover:brightness-110 active:scale-[0.98] ${
            isLarge ? "h-11 px-4 text-sm sm:h-12 sm:px-7 sm:text-base" : "h-10 px-3.5 text-sm sm:px-5"
          }`}
        >
          <LuSearch className="h-4 w-4 sm:hidden" aria-hidden="true" />
          <span className="hidden sm:inline">Search</span>
        </button>
      </div>

      {showDropdown && (
        <div className="absolute inset-x-0 top-full z-40 mt-2 animate-fade-in overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-2xl shadow-slate-900/10 dark:border-white/10 dark:bg-slate-900 dark:shadow-black/50">
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Recent searches
            </p>
            <button
              type="button"
              onClick={clearRecentSearches}
              className="text-xs font-semibold text-slate-400 transition hover:text-brand-600 dark:hover:text-brand-300"
            >
              Clear all
            </button>
          </div>
          {recentSearches.map((term) => (
            <div
              key={term}
              className="group flex items-center rounded-xl transition hover:bg-slate-100 dark:hover:bg-white/5"
            >
              <button
                type="button"
                onClick={() => submit(term)}
                className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                <LuClock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{term}</span>
              </button>
              <button
                type="button"
                onClick={() => removeRecentSearch(term)}
                aria-label={`Remove ${term} from recent searches`}
                className="mr-1 rounded-full p-1.5 text-slate-300 opacity-0 transition hover:bg-slate-200 hover:text-slate-600 focus-visible:opacity-100 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200"
              >
                <LuX className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </form>
  );
};

export default SearchBar;
