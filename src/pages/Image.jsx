import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  LuAlertTriangle,
  LuArrowLeft,
  LuDownload,
  LuExpand,
  LuExternalLink,
  LuEye,
  LuHeart,
  LuLink,
  LuRefreshCw,
} from "react-icons/lu";
import { FaSquareFacebook, FaWhatsapp, FaXTwitter } from "react-icons/fa6";
import { AiOutlineMail } from "react-icons/ai";
import {
  FacebookShareButton,
  WhatsappShareButton,
  TwitterShareButton,
  EmailShareButton,
} from "react-share";
import { saveAs } from "file-saver";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ImageGrid from "../components/ImageGrid";
import { ImageGridSkeleton } from "../components/Skeletons";
import SectionHeading from "../components/SectionHeading";
import StateMessage from "../components/StateMessage";
import { useApp } from "../context/app-context";
import { usePageTitle } from "../hooks/usePageTitle";
import { getLargeSources, getPhoto, getRelatedPhotos, getWebformatSources } from "../lib/pixabay";
import { toast } from "../lib/toast";
import { capitalize, formatCompact, getTags, slugify, titleCaseList } from "../lib/format";

// eslint-disable-next-line react/prop-types
const DetailShell = ({ children }) => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

const Image = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useApp();

  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [related, setRelated] = useState([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [downloadOption, setDownloadOption] = useState("large");
  const [downloading, setDownloading] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const [showAllTags, setShowAllTags] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);

  const heading = photo
    ? titleCaseList(photo.name) || (photo.heading ? capitalize(photo.heading) : "Free stock photo")
    : "Photo";

  usePageTitle(loading ? "Loading photo" : photo ? heading : "Photo");

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setPhoto(null);
    setRelated([]);
    setAvatarError(false);
    setShowAllTags(false);
    setDownloadOption("large");

    getPhoto(id, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setPhoto(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setError(err?.message || "Couldn't load this photo. Please try again.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  useEffect(() => {
    if (!photo) return undefined;

    const controller = new AbortController();
    setRelatedLoading(true);
    setRelated([]);

    getRelatedPhotos(photo, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setRelated(items);
        setRelatedLoading(false);
      })
      .catch((err) => {
        if (err?.name === "AbortError" || controller.signal.aborted) return;
        setRelated([]);
        setRelatedLoading(false);
      });

    return () => controller.abort();
  }, [photo]);

  const tags = useMemo(() => getTags(photo?.tags), [photo]);
  const favorite = photo ? isFavorite(photo.id) : false;

  const imageSources = useMemo(() => {
    if (!photo) return [];
    return [...new Set([...getLargeSources(photo), ...getWebformatSources(photo)])];
  }, [photo]);

  const activeImageUrl = imageSources[imageIndex] || imageSources[0] || "";

  useEffect(() => {
    setImageIndex(0);
  }, [photo]);

  const downloadOptions = useMemo(() => {
    if (!photo) return [];

    const originalWidth = Number(photo.imageWidth) || 0;
    const originalHeight = Number(photo.imageHeight) || 0;
    const landscape = originalWidth >= originalHeight;
    const longSide = Math.min(1280, Math.max(originalWidth, originalHeight) || 1280);
    const largeWidth = landscape
      ? longSide
      : Math.round((longSide * originalWidth) / (originalHeight || 1));
    const largeHeight = landscape
      ? Math.round((longSide * originalHeight) / (originalWidth || 1))
      : longSide;

    return [
      {
        id: "web",
        label: "Standard",
        description: "Perfect for web & social",
        candidates: getWebformatSources(photo),
        width: photo.webformatWidth,
        height: photo.webformatHeight,
        external: false,
      },
      {
        id: "large",
        label: "Large",
        description: "Crisp on screens & slides",
        candidates: getLargeSources(photo),
        width: largeWidth || 1280,
        height: largeHeight || 853,
        external: false,
      },
      {
        id: "original",
        label: "Original",
        description: "Full resolution on Pixabay",
        candidates: [photo.pageURL].filter(Boolean),
        width: originalWidth,
        height: originalHeight,
        external: true,
      },
    ];
  }, [photo]);

  const selectedOption =
    downloadOptions.find((option) => option.id === downloadOption) || downloadOptions[0];

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareTitle = `${heading} — Pixato`;

  const handleBack = () => {
    if (window.history.state && window.history.state.idx > 0) navigate(-1);
    else navigate("/search");
  };

  const handleToggleFavorite = () => {
    if (!photo) return;
    const added = toggleFavorite(photo);
    if (added) toast.success("Saved to favorites");
    else toast.info("Removed from favorites");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Couldn't copy the link. Please copy it from the address bar.");
    }
  };

  const handleDownload = async () => {
    if (!photo || !selectedOption || downloading) return;

    if (selectedOption.external) {
      window.open(selectedOption.candidates[0], "_blank", "noopener,noreferrer");
      toast.info("Opening full-resolution download on Pixabay");
      return;
    }

    setDownloading(true);
    let saved = false;

    for (const url of selectedOption.candidates) {
      if (saved) break;
      try {
        const response = await fetch(url);
        if (!response.ok) continue;
        const blob = await response.blob();
        const extension = (
          url.split("?")[0].match(/\.(jpe?g|png|webp|gif)$/i)?.[1] || "jpg"
        ).toLowerCase();
        const baseName = slugify(tags[0] || photo.name || "pixato-photo");
        saveAs(blob, `${baseName}-${photo.id}.${extension}`);
        saved = true;
      } catch {
        // Try the next image source.
      }
    }

    if (saved) {
      toast.success("Download started");
    } else {
      // Cross-origin downloads can be blocked by the browser — open the image instead.
      window.open(selectedOption.candidates[0], "_blank", "noopener,noreferrer");
      toast.error("Direct download was blocked — opened the image in a new tab.");
    }
    setDownloading(false);
  };

  if (loading) {
    return (
      <DetailShell>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="h-9 w-24 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(350px,1fr)] lg:gap-8">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-200/70 dark:bg-slate-800/70">
              <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/5" />
            </div>
            <div className="space-y-4">
              {[0, 1, 2].map((item) => (
                <div key={item} className="surface space-y-3 p-5">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                      <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
                    </div>
                  </div>
                  <div className="h-3 w-full animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-slate-200/80 dark:bg-slate-800/80" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </DetailShell>
    );
  }

  if (error) {
    return (
      <DetailShell>
        <StateMessage
          tone="rose"
          icon={<LuAlertTriangle className="h-7 w-7" aria-hidden="true" />}
          title="We couldn't load this photo"
          description={error}
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="btn-primary"
              >
                <LuRefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
              </button>
              <button type="button" onClick={handleBack} className="btn-secondary">
                <LuArrowLeft className="h-4 w-4" aria-hidden="true" /> Go back
              </button>
            </div>
          }
        />
      </DetailShell>
    );
  }

  if (!photo) {
    return (
      <DetailShell>
        <StateMessage
          tone="brand"
          icon={<LuEye className="h-7 w-7" aria-hidden="true" />}
          title="Photo not found"
          description="This photo may have been removed, or the link might be incorrect. Try exploring other photos instead."
          action={
            <Link to="/search" className="btn-primary">
              Explore photos
            </Link>
          }
        />
      </DetailShell>
    );
  }

  const visibleTags = showAllTags ? tags : tags.slice(0, 10);
  const stats = [
    { label: "Views", value: photo.views, icon: LuEye },
    { label: "Likes", value: photo.likes, icon: LuHeart },
    { label: "Downloads", value: photo.downloads, icon: LuDownload },
  ];

  return (
    <DetailShell>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20 dark:hover:text-white"
          >
            <LuArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
          </button>
          <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
            Photo #{photo.id}
          </span>
        </div>

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(350px,1fr)] lg:gap-8">
          {/* Image */}
          <div className="group relative flex items-center justify-center overflow-hidden rounded-3xl bg-slate-100 ring-1 ring-slate-900/5 dark:bg-slate-900/70 dark:ring-white/10">
            <img
              src={activeImageUrl}
              alt={photo.description || photo.tags || "Free stock photo"}
              onError={() =>
                setImageIndex((current) => Math.min(current + 1, imageSources.length - 1))
              }
              className="max-h-[72vh] w-full object-contain"
            />
            <a
              href={activeImageUrl}
              target="_blank"
              rel="noreferrer"
              className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-slate-950/60 px-3 py-1.5 text-xs font-semibold text-white opacity-100 backdrop-blur-md transition hover:bg-slate-950/80 focus:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            >
              <LuExpand className="h-3.5 w-3.5" aria-hidden="true" /> Open full image
            </a>
          </div>

          {/* Details sidebar */}
          <aside className="space-y-4">
            {/* Author + title + stats */}
            <div className="surface p-5">
              <div className="flex items-center gap-3">
                <div className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-base font-bold text-white ring-2 ring-white dark:ring-slate-900">
                  {(photo.user || "P").charAt(0).toUpperCase()}
                  {photo.userImageURL && !avatarError && (
                    <img
                      src={photo.userImageURL}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-slate-900 dark:text-white">
                    {photo.user || "Unknown photographer"}
                  </p>
                  <a
                    href={photo.pageURL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
                  >
                    View on Pixabay <LuExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  aria-pressed={favorite}
                  className={`ml-auto inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-sm font-semibold transition ${
                    favorite
                      ? "bg-rose-500 text-white shadow-lg shadow-rose-500/25 hover:bg-rose-600"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-rose-300 hover:text-rose-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:text-rose-300"
                  }`}
                >
                  <LuHeart className={`h-4 w-4 ${favorite ? "fill-current" : ""}`} aria-hidden="true" />
                  <span className="hidden sm:inline">{favorite ? "Saved" : "Save"}</span>
                </button>
              </div>

              <div className="mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-balance text-xl font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white">
                    {heading}
                  </h1>
                  {photo.isAiGenerated && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-600 dark:bg-amber-500/10 dark:text-amber-300">
                      AI generated
                    </span>
                  )}
                </div>
                {photo.description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    {photo.description}
                  </p>
                )}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {stats.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    title={Number(value || 0).toLocaleString("en-US")}
                    className="rounded-xl bg-slate-50 px-2 py-3 text-center dark:bg-white/5"
                  >
                    <Icon className="mx-auto h-4 w-4 text-slate-400" aria-hidden="true" />
                    <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatCompact(value)}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Download */}
            <div className="surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">Download</h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300">
                  Free
                </span>
              </div>

              <div className="mt-3 space-y-2" role="radiogroup" aria-label="Download size">
                {downloadOptions.map((option) => {
                  const active = downloadOption === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setDownloadOption(option.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                        active
                          ? "border-brand-500 bg-brand-50/70 ring-1 ring-brand-500/30 dark:border-brand-400 dark:bg-brand-500/10"
                          : "border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20"
                      }`}
                    >
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 ${
                          active
                            ? "border-brand-500 dark:border-brand-400"
                            : "border-slate-300 dark:border-slate-600"
                        }`}
                        aria-hidden="true"
                      >
                        {active && (
                          <span className="h-2 w-2 rounded-full bg-brand-500 dark:bg-brand-400" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-slate-900 dark:text-white">
                          {option.label}
                        </span>
                        <span className="block text-xs text-slate-500 dark:text-slate-400">
                          {option.description}
                        </span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold tabular-nums text-slate-500 dark:bg-white/10 dark:text-slate-300">
                        {option.width} × {option.height}
                        {option.external && (
                          <LuExternalLink className="h-3 w-3" aria-hidden="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="btn-primary mt-4 w-full py-3 text-[15px]"
              >
                {downloading ? (
                  <>
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      aria-hidden="true"
                    />
                    Preparing download…
                  </>
                ) : selectedOption?.external ? (
                  <>
                    <LuExternalLink className="h-4 w-4" aria-hidden="true" /> Open full resolution
                  </>
                ) : (
                  <>
                    <LuDownload className="h-4 w-4" aria-hidden="true" /> Download free
                  </>
                )}
              </button>
              <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-400 dark:text-slate-500">
                Free to use under the{" "}
                <a
                  href="https://pixabay.com/service/license-summary/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-slate-500 underline decoration-dotted underline-offset-2 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
                >
                  Pixabay Content License
                </a>
              </p>
            </div>

            {/* Tags + share */}
            <div className="surface p-5">
              {tags.length > 0 && (
                <>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Tags</h2>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {visibleTags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/search?q=${encodeURIComponent(tag)}`}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-brand-500/40 dark:hover:bg-brand-500/10 dark:hover:text-brand-200"
                      >
                        #{tag}
                      </Link>
                    ))}
                    {tags.length > 10 && (
                      <button
                        type="button"
                        onClick={() => setShowAllTags((value) => !value)}
                        className="rounded-full px-2.5 py-1 text-xs font-semibold text-brand-600 transition hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-white/5"
                      >
                        {showAllTags ? "Show less" : `+${tags.length - 10} more`}
                      </button>
                    )}
                  </div>
                </>
              )}

              <h2
                className={`text-base font-bold text-slate-900 dark:text-white ${
                  tags.length > 0 ? "mt-5" : ""
                }`}
              >
                Share
              </h2>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <FacebookShareButton
                  url={shareUrl}
                  hashtag="#Pixato"
                  resetButtonStyle={false}
                  aria-label="Share on Facebook"
                  className="share-btn hover:bg-[#1877F2]"
                >
                  <FaSquareFacebook className="h-[18px] w-[18px]" aria-hidden="true" />
                </FacebookShareButton>
                <WhatsappShareButton
                  url={shareUrl}
                  title={shareTitle}
                  resetButtonStyle={false}
                  aria-label="Share on WhatsApp"
                  className="share-btn hover:bg-[#25D366]"
                >
                  <FaWhatsapp className="h-[19px] w-[19px]" aria-hidden="true" />
                </WhatsappShareButton>
                <TwitterShareButton
                  url={shareUrl}
                  title={shareTitle}
                  resetButtonStyle={false}
                  aria-label="Share on X"
                  className="share-btn hover:bg-[#0f1419]"
                >
                  <FaXTwitter className="h-4 w-4" aria-hidden="true" />
                </TwitterShareButton>
                <EmailShareButton
                  url={shareUrl}
                  subject={shareTitle}
                  resetButtonStyle={false}
                  aria-label="Share by email"
                  className="share-btn hover:bg-brand-600"
                >
                  <AiOutlineMail className="h-[18px] w-[18px]" aria-hidden="true" />
                </EmailShareButton>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  aria-label="Copy link to this photo"
                  title="Copy link"
                  className="share-btn hover:bg-brand-500"
                >
                  <LuLink className="h-[17px] w-[17px]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Related photos */}
        {(relatedLoading || related.length > 0) && (
          <section className="mt-14">
            <SectionHeading
              eyebrow="Discover more"
              title="You might also like"
              description="More photos with a similar vibe, picked from the same tag."
            />
            <div className="mt-6">
              {relatedLoading ? <ImageGridSkeleton count={8} /> : <ImageGrid photos={related} />}
            </div>
          </section>
        )}
      </div>
    </DetailShell>
  );
};

export default Image;
