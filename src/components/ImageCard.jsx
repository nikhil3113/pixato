/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { LuHeart } from "react-icons/lu";
import { useApp } from "../context/app-context";
import { toast } from "../lib/toast";
import { formatCompact, getTags } from "../lib/format";
import { getWebformatSources } from "../lib/pixabay";

const ImageCard = ({ image, index = 0 }) => {
  const { isFavorite, toggleFavorite } = useApp();
  const sources = getWebformatSources(image);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const favorite = isFavorite(image.id);
  const tags = getTags(image.tags);
  const firstTag = tags[0];
  const currentSrc = sources[sourceIndex] || "";

  const handleFavorite = () => {
    const added = toggleFavorite(image);
    if (added) toast.success("Saved to favorites");
    else toast.info("Removed from favorites");
  };

  const handleImageError = () => {
    setSourceIndex((indexValue) => Math.min(indexValue + 1, Math.max(sources.length - 1, 0)));
  };

  const width = image.webformatWidth || 4;
  const height = image.webformatHeight || 3;

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 11) * 35}ms` }}
      className="group relative mb-4 block break-inside-avoid animate-fade-up overflow-hidden rounded-2xl bg-slate-200/70 shadow-sm ring-1 ring-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/15 dark:bg-slate-800/80 dark:ring-white/10 dark:hover:shadow-black/50 xl:mb-5"
    >
      <Link
        to={`/${image.id}`}
        aria-label={`View photo: ${image.description || image.tags || "free stock photo"}`}
        className="absolute inset-0 z-[1] rounded-2xl"
      />

      <div className="relative overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
        {image.previewURL && !loaded && (
          <img
            src={image.previewURL}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-110 object-cover blur-lg"
          />
        )}
        <img
          src={currentSrc}
          alt={image.description || image.tags || "Free stock photo"}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={handleImageError}
          className={`relative h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.04] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {firstTag && (
          <span className="pointer-events-none absolute left-3 top-3 max-w-[62%] truncate rounded-full bg-slate-950/40 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
            #{firstTag}
          </span>
        )}

        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorite ? "Remove from favorites" : "Save to favorites"}
          aria-pressed={favorite}
          className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-110 active:scale-95 ${
            favorite
              ? "bg-rose-500 text-white"
              : "bg-white/90 text-slate-700 hover:bg-white dark:bg-slate-900/80 dark:text-slate-100 dark:hover:bg-slate-900"
          } ${
            favorite
              ? "opacity-100"
              : "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          }`}
        >
          <LuHeart
            className={`h-[18px] w-[18px] ${favorite ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-1.5 items-center justify-between gap-2 p-3.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-[11px] font-bold text-white ring-2 ring-white/60">
              {image.userImageURL ? (
                <img
                  src={image.userImageURL}
                  alt=""
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                (image.user || "P").charAt(0).toUpperCase()
              )}
            </span>
            <span className="truncate text-xs font-semibold text-white">
              {image.user || "Pixabay"}
            </span>
          </div>
          {image.likes !== undefined && (
            <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-white/90">
              <LuHeart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {formatCompact(image.likes)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

export default ImageCard;
