import { notFound } from "next/navigation";

export const instant = false;

/**
 * Catch-all route inside `[lang]` so any unknown localized path (e.g. /ar/xyz, /en/abc)
 * renders `src/app/[lang]/not-found.tsx` with the 6 custom solar 404 scenes
 * instead of falling through to Next.js's default `/_not-found` page.
 */
export default function CatchAllNotFound() {
  notFound();
}
