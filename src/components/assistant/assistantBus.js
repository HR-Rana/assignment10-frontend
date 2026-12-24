const ASSISTANT_EVENT = "bechedaw:open-assistant";

/** Open the Bechedaw Assistant widget from anywhere (navbar, hero, empty states). */
export function openAssistant(detail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ASSISTANT_EVENT, { detail }));
}

/** Subscribe to assistant open requests. Returns an unsubscribe function. */
export function onOpenAssistant(handler) {
  if (typeof window === "undefined") return () => {};
  const listener = (event) => handler(event.detail || {});
  window.addEventListener(ASSISTANT_EVENT, listener);
  return () => window.removeEventListener(ASSISTANT_EVENT, listener);
}
