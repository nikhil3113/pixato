import { Link } from "react-router-dom";
import { LuAperture, LuExternalLink } from "react-icons/lu";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-slate-200/70 bg-white/60 dark:border-white/[0.06] dark:bg-white/[0.02]">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 via-brand-500 to-amber-400 text-white shadow-glow">
            <LuAperture className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
              Pixato<span className="text-brand-500 dark:text-brand-400">.</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Free, high-quality photos for every project.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Link to="/search" className="transition hover:text-brand-600 dark:hover:text-white">
            Explore
          </Link>
          <Link to="/favorites" className="transition hover:text-brand-600 dark:hover:text-white">
            Favorites
          </Link>
          <a
            href="https://pixabay.com/api/docs/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-brand-600 dark:hover:text-white"
          >
            Pixabay API <LuExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href="https://pixabay.com/service/license-summary/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-brand-600 dark:hover:text-white"
          >
            License <LuExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="text-xs text-slate-400 dark:text-slate-500">
          © {year} Pixato · Photos from Pixabay
        </p>
      </div>
    </footer>
  );
};

export default Footer;
