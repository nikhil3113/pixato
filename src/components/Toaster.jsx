import { useSyncExternalStore } from "react";
import { LuAlertCircle, LuCheckCircle, LuInfo, LuX } from "react-icons/lu";
import { subscribeToToasts, getToastsSnapshot, dismissToast } from "../lib/toast";

const ICONS = {
  success: LuCheckCircle,
  error: LuAlertCircle,
  info: LuInfo,
};

const TONES = {
  success: "text-emerald-500",
  error: "text-rose-500",
  info: "text-brand-500",
};

const Toaster = () => {
  const toasts = useSyncExternalStore(subscribeToToasts, getToastsSnapshot);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
    >
      {toasts.map((item) => {
        const Icon = ICONS[item.type] || LuInfo;
        return (
          <div
            key={item.id}
            role="status"
            className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3 text-sm font-semibold text-slate-700 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95 dark:text-slate-100"
          >
            <Icon className={`h-5 w-5 shrink-0 ${TONES[item.type] || TONES.info}`} aria-hidden="true" />
            <span className="flex-1 leading-snug">{item.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Dismiss notification"
              className="rounded-full p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
            >
              <LuX className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toaster;
