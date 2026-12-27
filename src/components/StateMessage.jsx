const TONES = {
  slate: "bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300",
  rose: "bg-rose-50 text-rose-500 dark:bg-rose-500/10 dark:text-rose-300",
  brand: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300",
};

// eslint-disable-next-line react/prop-types
const StateMessage = ({ icon, title, description, action, tone = "slate", className = "" }) => (
  <div
    className={`mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-16 text-center animate-fade-up sm:py-20 ${className}`}
  >
    {icon && (
      <div
        className={`mb-5 grid h-16 w-16 place-items-center rounded-2xl ${
          TONES[tone] || TONES.slate
        }`}
      >
        {icon}
      </div>
    )}
    <h2 className="text-balance text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
      {title}
    </h2>
    {description && (
      <p className="mt-2 text-pretty text-sm leading-relaxed text-slate-500 dark:text-slate-400">
        {description}
      </p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default StateMessage;
