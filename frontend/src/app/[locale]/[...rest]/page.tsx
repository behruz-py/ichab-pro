import { notFound } from "next/navigation";

// Any path under a locale that no route matches lands here, so it renders
// the locale's styled not-found page (with header and footer) instead of
// Next's bare default, which breaks because the root layout has no <html>.
export default function CatchAll() {
  notFound();
}
