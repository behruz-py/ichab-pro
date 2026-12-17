"use client";

import { Package } from "lucide-react";
import { resolveIcon } from "@/components/ui/DynamicIcon";

/**
 * Stand-in artwork for a product without photos, styled as an engineering
 * drawing plate: blueprint grid, crop marks, the category icon in line art,
 * and the model designation set large. Reads as a deliberate design rather
 * than a missing image. The grid and icon drift on hover of an ancestor
 * `.group`; `size="stage"` is the large detail-page version.
 */
export function ProductVisual({
  sku, category, iconName, rgb, size = "card",
}: {
  sku?: string | null; category?: string | null; iconName?: string | null; rgb: string; size?: "card" | "stage";
}) {
  const Icon = resolveIcon(iconName) ?? Package;
  const stage = size === "stage";
  const mark = (pos: string) => (
    <span aria-hidden className={`absolute ${pos} w-4 h-4 sm:w-5 sm:h-5`} style={{ borderColor: `rgba(${rgb},0.55)` }} />
  );

  return (
    <div className="bp absolute inset-0 overflow-hidden" aria-hidden
      style={{
        "--tone-rgb": rgb,
        background: `radial-gradient(ellipse 70% 65% at 50% 42%, rgba(${rgb},var(--bp-glow)), transparent 72%), linear-gradient(160deg, rgba(var(--bp-line),0.05), transparent 60%)`,
      } as React.CSSProperties}>
      {/* blueprint grid: fine + major lines */}
      <div className="absolute -inset-12 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-6 group-hover:-translate-y-4 motion-reduce:transition-none"
        style={{
          // grid lines: blueprint slate on light, the tone on dark (.bp in globals.css)
          backgroundImage: `linear-gradient(rgba(var(--bp-line),0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--bp-line),0.10) 1px, transparent 1px),
            linear-gradient(rgba(var(--bp-line),0.20) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--bp-line),0.20) 1px, transparent 1px)`,
          backgroundSize: stage ? "24px 24px, 24px 24px, 120px 120px, 120px 120px" : "16px 16px, 16px 16px, 80px 80px, 80px 80px",
          maskImage: "radial-gradient(ellipse 75% 70% at 50% 45%, black 30%, transparent 85%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 70% at 50% 45%, black 30%, transparent 85%)",
        }} />

      {/* crop marks */}
      {mark("top-3 left-3 border-t-2 border-l-2")}
      {mark("top-3 right-3 border-t-2 border-r-2")}
      {mark("bottom-3 left-3 border-b-2 border-l-2")}
      {mark("bottom-3 right-3 border-b-2 border-r-2")}

      {/* centre: line-art icon with a measuring ring */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.04] motion-reduce:transition-none"
          style={{ width: stage ? "min(52%, 300px)" : "46%", aspectRatio: "1" }}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full transition-transform duration-[1600ms] ease-out group-hover:rotate-45 motion-reduce:transition-none">
            <circle cx="50" cy="50" r="48" fill="none" strokeWidth="0.6" style={{ stroke: `rgba(${rgb},0.45)` }} strokeDasharray="1 3" />
            <circle cx="50" cy="50" r="40" fill="none" strokeWidth="0.5" style={{ stroke: `rgba(var(--bp-line),0.35)` }} />
            {[0, 90, 180, 270].map((a) => (
              <line key={a} x1="50" y1="0" x2="50" y2="7" strokeWidth="0.8" style={{ stroke: `rgba(${rgb},0.6)` }} transform={`rotate(${a} 50 50)`} />
            ))}
          </svg>
          <Icon strokeWidth={stage ? 1 : 1.15} style={{ color: `rgb(${rgb})`, width: "52%", height: "52%" }} />
        </div>
      </div>

      {/* title block, like a drawing's stamp */}
      {(sku || category) && (
        <div className={`absolute left-0 right-0 bottom-0 flex items-end justify-between gap-3 ${stage ? "px-10 sm:px-12 pb-9 sm:pb-11" : "px-8 pb-7"}`}>
          {sku ? (
            <span className={`font-display font-bold tracking-tight leading-none ${stage ? "text-3xl sm:text-4xl" : "text-xl"}`}
              style={{ color: `rgb(${rgb})` }}>
              {sku}
            </span>
          ) : <span />}
          {category && stage && (
            <span className="hidden lg:block type-caption uppercase tracking-[0.16em] text-right max-w-[45%]" style={{ color: "var(--content-muted)" }}>{category}</span>
          )}
        </div>
      )}
    </div>
  );
}
