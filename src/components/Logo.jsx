import { Link } from "react-router-dom";
import { LuAperture } from "react-icons/lu";

// eslint-disable-next-line react/prop-types
const Logo = ({ className = "" }) => (
  <Link
    to="/"
    aria-label="Pixato home"
    className={`group inline-flex items-center gap-2.5 ${className}`}
  >
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-600 via-brand-500 to-amber-400 text-white shadow-glow transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
      <LuAperture className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
    </span>
    <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
      Pixato<span className="text-brand-500 dark:text-brand-400">.</span>
    </span>
  </Link>
);

export default Logo;
