import { NavLink } from "react-router-dom";
import { LuCompass, LuHeart, LuMoon, LuSun } from "react-icons/lu";
import Logo from "./Logo";
import { useApp } from "../context/app-context";

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition sm:px-4 ${
    isActive
      ? "bg-brand-50 text-brand-700 dark:bg-white/10 dark:text-white"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
  }`;

const Navbar = () => {
  const { theme, toggleTheme, favorites } = useApp();
  const count = favorites.length;
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-900/[0.06] bg-white/80 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#0b0b0d]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav aria-label="Main navigation" className="flex items-center gap-1 sm:gap-1.5">
          <NavLink to="/search" aria-label="Explore photos" className={navLinkClass}>
            <LuCompass className="h-[18px] w-[18px]" aria-hidden="true" />
            <span className="hidden sm:inline">Explore</span>
          </NavLink>
          <NavLink
            to="/favorites"
            aria-label={`Favorites${count ? ` (${count})` : ""}`}
            className={navLinkClass}
          >
            <LuHeart
              className={`h-[18px] w-[18px] ${
                count > 0 ? "fill-current text-rose-500 dark:text-rose-400" : ""
              }`}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Favorites</span>
            {count > 0 && (
              <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-gradient-to-r from-brand-600 to-brand-700 px-1.5 text-[11px] font-bold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </NavLink>
          <button
            type="button"
            onClick={toggleTheme}
            className="icon-btn ml-0.5"
            aria-label={`Switch to ${nextTheme} mode`}
            title={`Switch to ${nextTheme} mode`}
          >
            {theme === "dark" ? (
              <LuSun className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <LuMoon className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
