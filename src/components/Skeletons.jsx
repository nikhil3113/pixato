const HEIGHTS = [
  "h-48",
  "h-64",
  "h-56",
  "h-72",
  "h-44",
  "h-60",
  "h-52",
  "h-40",
  "h-[17rem]",
  "h-56",
  "h-64",
  "h-44",
];

// eslint-disable-next-line react/prop-types
export const ImageGridSkeleton = ({ count = 12, className = "" }) => (
  <div
    aria-hidden="true"
    className={`columns-2 gap-4 sm:columns-3 lg:columns-4 xl:gap-5 ${className}`}
  >
    {Array.from({ length: count }).map((_, index) => (
      <div
        key={index}
        className={`relative mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 xl:mb-5 ${
          HEIGHTS[index % HEIGHTS.length]
        }`}
      >
        <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-white/5" />
      </div>
    ))}
  </div>
);

export default ImageGridSkeleton;
