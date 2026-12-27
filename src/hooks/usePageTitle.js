import { useEffect } from "react";

const BASE_TITLE = "Pixato — Free stock photos & images";

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Pixato` : BASE_TITLE;
    return () => {
      document.title = BASE_TITLE;
    };
  }, [title]);
}
