import { Link } from "react-router-dom";
import { LuArrowRight, LuHeart, LuTrash2 } from "react-icons/lu";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ImageGrid from "../components/ImageGrid";
import StateMessage from "../components/StateMessage";
import { useApp } from "../context/app-context";
import { usePageTitle } from "../hooks/usePageTitle";
import { toast } from "../lib/toast";

const Favorites = () => {
  usePageTitle("Your favorites");
  const { favorites, clearFavorites } = useApp();

  const handleClear = () => {
    if (favorites.length === 0) return;
    if (window.confirm("Remove all saved photos from your favorites?")) {
      clearFavorites();
      toast.info("Favorites cleared");
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-slate-200/70 dark:border-white/5">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[34rem] -translate-x-1/2 rounded-full bg-rose-500/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                  <LuHeart className="h-3.5 w-3.5 fill-current" aria-hidden="true" /> Your collection
                </span>
                <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  Saved favorites
                </h1>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {favorites.length === 0
                    ? "Photos you save will show up here."
                    : `${favorites.length} ${favorites.length === 1 ? "photo" : "photos"} saved on this device.`}
                </p>
              </div>

              {favorites.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 shadow-sm transition hover:border-rose-300 hover:text-rose-700 dark:border-white/10 dark:bg-white/5 dark:text-rose-300 dark:hover:border-rose-500/40"
                >
                  <LuTrash2 className="h-4 w-4" aria-hidden="true" /> Clear all
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {favorites.length === 0 ? (
            <StateMessage
              tone="brand"
              icon={<LuHeart className="h-7 w-7" aria-hidden="true" />}
              title="No favorites yet"
              description="Tap the heart on any photo to save it here for later. Your favorites stay private on this device."
              action={
                <Link to="/search" className="btn-primary">
                  Explore photos <LuArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          ) : (
            <ImageGrid photos={favorites} />
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Favorites;
