import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LuArrowRight,
  LuClock,
  LuDownload,
  LuHeart,
  LuSparkles,
  LuTrendingUp,
  LuX,
  LuZap,
} from "react-icons/lu";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SearchBar from "../components/SearchBar";
import ImageGrid from "../components/ImageGrid";
import { ImageGridSkeleton } from "../components/Skeletons";
import SectionHeading from "../components/SectionHeading";
import { useApp } from "../context/app-context";
import { usePageTitle } from "../hooks/usePageTitle";
import { hasApiKey, searchPhotos } from "../lib/pixabay";
import { POPULAR_CATEGORIES, TRENDING_SEARCHES } from "../lib/constants";
import bgImage from "../assets/bg.webp";

const FEATURES = [
  {
    icon: LuZap,
    title: "Instant search",
    description: "Find the right image in seconds across millions of photos.",
    gradient: "from-amber-400 to-orange-500",
  },
  {
    icon: LuDownload,
    title: "Download in any size",
    description: "Pick web, large or full resolution — all free to use.",
    gradient: "from-brand-600 to-brand-400",
  },
  {
    icon: LuHeart,
    title: "Keep favorites",
    description: "Save images you love and pick up right where you left off.",
    gradient: "from-rose-400 to-pink-500",
  },
];

const Landing = () => {
  usePageTitle("");
  const navigate = useNavigate();
  const { addRecentSearch, recentSearches, removeRecentSearch, clearRecentSearches } = useApp();

  const [query, setQuery] = useState("");
  const [popular, setPopular] = useState([]);
  const [popularLoading, setPopularLoading] = useState(hasApiKey);

  useEffect(() => {
    if (!hasApiKey) return undefined;

    const controller = new AbortController();
    setPopularLoading(true);

    searchPhotos({ perPage: 12, order: "popular", signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setPopular(data.hits);
        setPopularLoading(false);
      })
      .catch((error) => {
        if (error?.name === "AbortError") return;
        setPopular([]);
        setPopularLoading(false);
      });

    return () => controller.abort();
  }, []);

  const submitSearch = (term) => {
    const cleaned = (term || "").trim();
    if (cleaned) addRecentSearch(cleaned);
    navigate(cleaned ? `/search?q=${encodeURIComponent(cleaned)}` : "/search");
  };

  const openCategory = (category) => {
    const params = new URLSearchParams({ q: category.query, category: category.value });
    navigate(`/search?${params.toString()}`);
  };

  const showPopular = popularLoading || popular.length > 0;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative mx-auto max-w-7xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-slate-950 shadow-2xl shadow-black/30 ring-1 ring-white/10">
            <img
              src={bgImage}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0b12]/95 via-[#111017]/70 to-[#0b0e15]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060608]/85 via-transparent to-transparent" />
            <div className="pointer-events-none absolute -left-24 top-8 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-rose-400/15 blur-3xl" />

            <div className="relative z-10 px-5 pb-14 pt-14 sm:px-10 sm:pb-16 sm:pt-20 lg:px-16 lg:pb-20 lg:pt-24">
              <div className="animate-fade-up">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md sm:text-sm">
                  <LuSparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  Free high-quality photos · Powered by Pixabay
                </span>
                <h1 className="mt-6 max-w-3xl text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Find the perfect photo for{" "}
                  <span className="text-gradient-hero">every idea.</span>
                </h1>
                <p className="mt-5 max-w-xl text-pretty text-base leading-relaxed text-slate-300 sm:text-lg">
                  Search millions of stunning, royalty-free images for your projects, presentations
                  and social posts.
                </p>
              </div>

              <div className="mt-8 max-w-2xl animate-fade-up" style={{ animationDelay: "100ms" }}>
                <SearchBar
                  value={query}
                  onChange={setQuery}
                  onSubmit={submitSearch}
                  size="lg"
                  enableShortcut
                  placeholder='Try "misty mountains" or "cozy coffee"…'
                />
              </div>

              <div
                className="mt-5 flex animate-fade-up flex-wrap items-center gap-2"
                style={{ animationDelay: "180ms" }}
              >
                <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-white/60">
                  <LuTrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> Trending
                </span>
                {TRENDING_SEARCHES.slice(0, 7).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => submitSearch(term)}
                    className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-sm font-medium text-white/90 backdrop-blur-md transition hover:border-white/30 hover:bg-white/20"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Recent searches */}
        {recentSearches.length > 0 && (
          <section className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center gap-2 px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
              <LuClock className="h-4 w-4" aria-hidden="true" /> Recent
            </span>
            {recentSearches.slice(0, 6).map((term) => (
              <span
                key={term}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white py-1 pl-3 pr-1 text-sm font-medium text-slate-600 shadow-sm transition hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-brand-500/40 dark:hover:text-white"
              >
                <button
                  type="button"
                  onClick={() => submitSearch(term)}
                  className="max-w-[160px] truncate"
                >
                  {term}
                </button>
                <button
                  type="button"
                  onClick={() => removeRecentSearch(term)}
                  aria-label={`Remove ${term} from recent searches`}
                  className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
                >
                  <LuX className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={clearRecentSearches}
              className="ml-1 text-xs font-semibold text-slate-400 transition hover:text-brand-600 dark:hover:text-brand-300"
            >
              Clear
            </button>
          </section>
        )}

        {/* Categories */}
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Browse"
            title="Explore by category"
            description="Jump straight into a topic and discover something new."
          />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {POPULAR_CATEGORIES.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => openCategory(category)}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card dark:border-white/10 dark:bg-slate-900/60 dark:hover:shadow-black/40"
                >
                  <div
                    className={`pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${category.gradient} opacity-15 blur-2xl transition-opacity duration-300 group-hover:opacity-40`}
                  />
                  <div
                    className={`relative grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${category.gradient} text-white shadow-lg`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="relative mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {category.label}
                  </p>
                  <p className="relative mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500 transition group-hover:text-brand-600 dark:text-slate-400 dark:group-hover:text-brand-300">
                    {category.description}
                    <LuArrowRight
                      className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Popular photos */}
        {showPopular && (
          <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <SectionHeading
                eyebrow="Fresh inspiration"
                title="Popular right now"
                description="The most-loved photos from the Pixabay community."
              />
              <Link
                to="/search"
                className="hidden shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-600 transition hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200 sm:inline-flex"
              >
                Browse all <LuArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6">
              {popularLoading ? (
                <ImageGridSkeleton count={8} />
              ) : (
                <ImageGrid photos={popular} />
              )}
            </div>
          </section>
        )}

        {/* Feature highlights */}
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="grid gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/60 sm:grid-cols-3 sm:p-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="flex items-start gap-4 rounded-2xl p-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${feature.gradient} text-white shadow-lg`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Landing;
