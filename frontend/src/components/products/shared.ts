// Plain (non-client) module so server components can read these values too;
// non-component exports of a "use client" file are opaque on the server.
import type { Availability, Product } from "@/types/api";

import { TONES } from "@/lib/tones";

// Category colours = the theme's brand tones (CSS-variable rgb triples),
// replacing the old off-brand six-colour palette.
export const PRODUCT_PALETTE = TONES;

export const AVAIL_RGB: Record<Availability, string> = {
  available: "16,185,129",
  on_order: "245,158,11",
  discontinued: "148,163,184",
};

export const categoryIdOf = (p: Product) =>
  p.category == null ? null : typeof p.category === "number" ? p.category : p.category.id;

// Line-art icon per category when the admin left the icon field empty, so
// photo-less products don't all show the same generic box.
const DEFAULT_CATEGORY_ICON: Record<string, string> = {
  "power-distribution": "Zap",
  "automation-cabinets": "Server",
  "power-converters": "AudioWaveform",
  "protection-devices": "ShieldCheck",
  "measuring-instruments": "Gauge",
  "solar-equipment": "Sun",
};

export const categoryIcon = (cat?: { slug?: string | null; icon?: string | null } | null) =>
  cat?.icon || (cat?.slug ? DEFAULT_CATEGORY_ICON[cat.slug] : null) || "Package";
