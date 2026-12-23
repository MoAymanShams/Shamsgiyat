export const ANNOUNCE_EVENT = "shams:announce";

/** Sends a polite screen-reader announcement to LiveAnnouncer. */
export function announce(message: string) {
  if (typeof window === "undefined" || !message.trim()) return;
  window.dispatchEvent(new CustomEvent(ANNOUNCE_EVENT, { detail: message }));
}
