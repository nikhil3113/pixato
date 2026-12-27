let toasts = [];
const listeners = new Set();
let nextId = 0;

const emit = () => {
  listeners.forEach((listener) => listener());
};

export function subscribeToToasts(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getToastsSnapshot() {
  return toasts;
}

export function dismissToast(id) {
  const next = toasts.filter((item) => item.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

function pushToast(message, type, options = {}) {
  const id = ++nextId;
  const item = {
    id,
    message,
    type,
    duration: options.duration ?? 2800,
  };

  toasts = [...toasts, item];
  emit();

  if (item.duration > 0 && typeof window !== "undefined") {
    window.setTimeout(() => dismissToast(id), item.duration);
  }

  return id;
}

export const toast = {
  success: (message, options) => pushToast(message, "success", options),
  error: (message, options) => pushToast(message, "error", options),
  info: (message, options) => pushToast(message, "info", options),
};
