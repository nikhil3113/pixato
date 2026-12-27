// eslint-disable-next-line react/prop-types
const SectionHeading = ({ eyebrow, title, description, className = "" }) => (
  <div className={className}>
    {eyebrow && (
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-300">
        {eyebrow}
      </p>
    )}
    <h2 className="mt-1.5 text-balance text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
      {title}
    </h2>
    {description && (
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
        {description}
      </p>
    )}
  </div>
);

export default SectionHeading;
