import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  LuAlertTriangle,
  LuArrowRight,
  LuChevronDown,
  LuRefreshCw,
  LuSearchX,
  LuSlidersHorizontal,
  LuX,
} from "react-icons/lu";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SearchBar from "../components/SearchBar";
import ImageGrid from "../components/ImageGrid";
import { ImageGridSkeleton } from "../components/Skeletons";
import StateMessage from "../components/StateMessage";
import { useApp } from "../context/app-context";
import { usePageTitle } from "../hooks/usePageTitle";
import { searchPhotos } from "../lib/pixabay";
import { toast } from "../lib/toast";
import { formatTotal } from "../lib/format";
import {
  CATEGORY_OPTIONS,
  COLOR_FILTERS,
  ORDER_OPTIONS,
  ORIENTATION_OPTIONS,
  TRENDING_SEARCHES,
} from "../lib/constants";

const PER_PAGE = 30;

const chipClass = (active) =>
  `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
    active
      ? "bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
      : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-white/20 dark:hover:text-white"
  }`;

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addRecentSearch } = useApp();

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const orientation = searchParams.get("orientation") || "";
  const color = searchParams.get("color") || "";
  const order = searchParams.get("order") === "latest" ? "latest" : "popular";

  const [inputValue, setInputValue] = useState(q);
  const [photos, setPhotos] = useState([]);
  const [totalHits, setTotalHits] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const queryKeyRef = useRef("");
  const sentinelRef = useRef(null);

  usePageTitle(q ? `Results for "${q}"` : "Explore free photos");

  useEffect(() => {
    setInputValue(q);
  }, [q]);

  const filters = { query: q, category, orientation, color, order };
  const filterKey = [q, category, orientation, color, order].join("|");

  // First page — refetches whenever the query or any filter changes.
  useEffect(() => {
    const controller = new AbortController();
    queryKeyRef.current = filterKey;

    setLoading(true);
    setLoadingMore(false);
    setError(null);
    setPhotos([]);
    setTotalHits(0);
    setHasMore(false);
    setPage(1);

    searchPhotos({ ...filters, page: 1, perPage: PER_PAGE, signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setPhotos(data.hits);
        setTotalHits(data.totalHits);
        setPage(1);
        setHasMore(data.hits.length === PER_PAGE && data.hits.length < data.totalHits);
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setError(err?.message || "Something went wrong while searching for photos. Please try again.");
        setLoading(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey, reloadKey]);

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !hasMore) return;

    const requestKey = queryKeyRef.current;
    setLoadingMore(true);

    try {
      const nextPage = page + 1;
      const data = await searchPhotos({
        ...filters,
        page: nextPage,
        perPage: PER_PAGE,
      });

      if (queryKeyRef.current !== requestKey) return;

      setPhotos((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        return [...prev, ...data.hits.filter((item) => !seen.has(item.id))];
      });
      setPage(nextPage);
      setTotalHits(data.totalHits);
      setHasMore(data.hits.length === PER_PAGE && nextPage * PER_PAGE < data.totalHits);
    } catch (err) {
      if (queryKeyRef.current === requestKey) {
        toast.error(err?.message || "Couldn't load more photos. Please try again.");
      }
    } finally {
      if (queryKeyRef.current === requestKey) setLoadingMore(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, loadingMore, hasMore, page, filterKey]);

  // Automatically fetch the next page when the sentinel scrolls into view.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore || error) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "600px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, error, loadMore]);

  const updateParams = useCallback(
    (updates) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === "" ||
            value === null ||
            value === undefined ||
            (key === "order" && value === "popular")
          ) {
            next.delete(key);
          } else {
            next.set(key, value);
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  const handleSearch = (term) => {
    const cleaned = (term || "").trim();
    if (cleaned) addRecentSearch(cleaned);
    updateParams({ q: cleaned });
  };

  const toggleCategory = (value) => {
    updateParams({ category: category === value ? "" : value });
  };

  const clearActiveFilters = () => updateParams({ orientation: "", color: "" });

  const resetAll = () => setSearchParams(new URLSearchParams());

  const activeFilterCount = [orientation, color].filter(Boolean).length;
  const hasActiveFilters = Boolean(q || category || orientation || color || order !== "popular");
  const selectedColor = COLOR_FILTERS.find((item) => item.value === color);
  const selectedOrientation = ORIENTATION_OPTIONS.find((item) => item.value === orientation);

  let resultsText = "";
  if (loading) resultsText = "Searching Pixabay…";
  else if (error) resultsText = "Couldn't load results";
  else if (totalHits === 0) resultsText = "No photos found";
  else if (totalHits === 1) resultsText = "1 photo found";
  else resultsText = `${formatTotal(totalHits)} photos found`;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Search header */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-white/70 dark:border-white/5 dark:bg-[#0b0b0d]">
          <div className="pointer-events-none absolute -top-32 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand-500/15 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 pb-5 pt-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl">
              <SearchBar
                value={inputValue}
                onChange={setInputValue}
                onSubmit={handleSearch}
                enableShortcut
                placeholder="Search free photos…"
              />
            </div>

            {/* Category chips */}
            <div className="relative mx-auto mt-5 max-w-5xl">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => updateParams({ category: "" })}
                  className={chipClass(!category)}
                  aria-pressed={!category}
                >
                  All topics
                </button>
                {CATEGORY_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => toggleCategory(option.value)}
                      className={chipClass(category === option.value)}
                      aria-pressed={category === option.value}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white via-white/80 to-transparent dark:from-[#0b0b0d] dark:via-[#0b0b0d]/80"
              />
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-balance text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                {q ? (
                  <>
                    Results for{" "}
                    <span className="text-brand-600 dark:text-brand-300">“{q}”</span>
                  </>
                ) : (
                  "Explore free photos"
                )}
              </h1>
              <p
                className="mt-1 text-sm text-slate-500 dark:text-slate-400"
                aria-live="polite"
              >
                {resultsText}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="relative inline-flex items-center">
                <span className="sr-only">Sort results</span>
                <select
                  value={order}
                  onChange={(event) =>
                    updateParams({ order: event.target.value === "popular" ? "" : event.target.value })
                  }
                  className="h-10 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-3.5 pr-9 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  {ORDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <LuChevronDown
                  className="pointer-events-none absolute right-3 h-4 w-4 text-slate-400"
                  aria-hidden="true"
                />
              </label>

              <button
                type="button"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
                className={`inline-flex h-10 items-center gap-2 rounded-xl border px-4 text-sm font-semibold shadow-sm transition ${
                  filtersOpen || activeFilterCount > 0
                    ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                }`}
              >
                <LuSlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Active filter chips */}
          {activeFilterCount > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {orientation && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 py-1 pl-3 pr-1 text-xs font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-200">
                  {selectedOrientation?.label || orientation}
                  <button
                    type="button"
                    onClick={() => updateParams({ orientation: "" })}
                    aria-label="Remove orientation filter"
                    className="rounded-full p-1 transition hover:bg-brand-100 dark:hover:bg-white/10"
                  >
                    <LuX className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              )}
              {color && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 py-1 pl-3 pr-1 text-xs font-semibold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-200">
                  <span
                    className="h-3 w-3 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                    style={{ background: selectedColor?.swatch }}
                    aria-hidden="true"
                  />
                  {selectedColor?.label || color}
                  <button
                    type="button"
                    onClick={() => updateParams({ color: "" })}
                    aria-label="Remove color filter"
                    className="rounded-full p-1 transition hover:bg-brand-100 dark:hover:bg-white/10"
                  >
                    <LuX className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              )}
              <button
                type="button"
                onClick={clearActiveFilters}
                className="ml-1 text-xs font-semibold text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
              >
                Clear filters
              </button>
            </div>
          )}

          {/* Filters panel */}
          {filtersOpen && (
            <div className="mt-4 animate-fade-up rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-card backdrop-blur sm:p-5 dark:border-white/10 dark:bg-slate-900/70">
              <div className="flex flex-col gap-5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Orientation
                  </p>
                  <div className="mt-2 inline-flex rounded-xl bg-slate-100 p-1 dark:bg-white/5">
                    {ORIENTATION_OPTIONS.map((option) => {
                      const active =
                        option.value === "" ? orientation === "" : orientation === option.value;
                      return (
                        <button
                          key={option.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() => updateParams({ orientation: option.value })}
                          className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                            active
                              ? "bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white"
                              : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Color
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {COLOR_FILTERS.map((option) => {
                      const active = color === option.value;
                      return (
                        <button
                          key={option.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            updateParams({ color: active ? "" : option.value })
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200"
                              : "border-slate-200 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full ring-1 ring-black/10 dark:ring-white/20"
                            style={{ background: option.swatch }}
                            aria-hidden="true"
                          />
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-7">
            {loading ? (
              <ImageGridSkeleton count={12} />
            ) : error ? (
              <StateMessage
                tone="rose"
                icon={<LuAlertTriangle className="h-7 w-7" aria-hidden="true" />}
                title="We couldn't load photos"
                description={error}
                action={
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="btn-primary"
                  >
                    <LuRefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
                  </button>
                }
              />
            ) : photos.length === 0 ? (
              <StateMessage
                tone="brand"
                icon={<LuSearchX className="h-7 w-7" aria-hidden="true" />}
                title={q ? `No photos found for “${q}”` : "No photos found"}
                description="Try a different keyword, or loosen your filters to discover more images."
                action={
                  <div className="flex flex-col items-center gap-4">
                    {hasActiveFilters && (
                      <button type="button" onClick={resetAll} className="btn-primary">
                        <LuRefreshCw className="h-4 w-4" aria-hidden="true" /> Reset search
                      </button>
                    )}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Try
                      </span>
                      {TRENDING_SEARCHES.slice(0, 5).map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setInputValue(term);
                            handleSearch(term);
                          }}
                          className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-brand-500/40 dark:hover:text-white"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                }
              />
            ) : (
              <>
                <ImageGrid photos={photos} />

                <div className="mt-8 flex flex-col items-center gap-3">
                  {hasMore ? (
                    <>
                      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />
                      <button
                        type="button"
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="btn-secondary disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {loadingMore ? (
                          <>
                            <span
                              className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-brand-500"
                              aria-hidden="true"
                            />
                            Loading more…
                          </>
                        ) : (
                          <>
                            Load more photos
                            <LuArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <p className="text-sm text-slate-400 dark:text-slate-500">
                      You&apos;ve reached the end · {photos.length} photos shown
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Search;
