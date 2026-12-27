// eslint-disable-next-line react/prop-types
const Loader = ({ label = "Loading…", className = "" }) => (
  <div
    className={`flex flex-col items-center justify-center gap-3 py-16 text-slate-500 dark:text-slate-400 ${className}`}
    role="status"
  >
    <div className="relative h-10 w-10" aria-hidden="true">
      <div className="absolute inset-0 rounded-full border-[3px] border-slate-200 dark:border-slate-700" />
      <div className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-t-brand-500" />
    </div>
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export default Loader;
