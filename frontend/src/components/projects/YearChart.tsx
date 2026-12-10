"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { tone } from "@/lib/tones";
import { EASE } from "@/components/editorial/hooks";

type Loc = Record<string, string>;
const T = {
  title: { uz: "Loyihalar yillar bo'yicha", ru: "Проекты по годам", en: "Projects by year" },
  unit:  { uz: "loyiha", ru: "проект(ов)", en: "project(s)" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

/**
 * Hero visual for the projects page: completed projects per year as bars
 * that grow in, show their count on hover/focus, and jump to that year's
 * section in the timeline below.
 */
export function YearChart({ counts, locale }: { counts: { year: number; count: number }[]; locale: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...counts.map((c) => c.count));
  const rows = [...counts].sort((a, b) => a.year - b.year);

  return (
    <div className="rounded-[24px] p-6 xl:p-7 backdrop-blur-md" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)" }}>
      <p className="type-caption uppercase tracking-[0.18em] font-bold text-white/55 mb-6">{tr(T.title, locale)}</p>
      <div className="flex items-end gap-3 h-60" role="list">
        {rows.map((r, i) => {
          const c = tone(i);
          const on = hover === r.year;
          return (
            <a key={r.year} href={`#year-${r.year}`} role="listitem"
              aria-label={`${r.year}: ${r.count} ${tr(T.unit, locale)}`}
              onMouseEnter={() => setHover(r.year)} onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(r.year)} onBlur={() => setHover(null)}
              className="group relative flex-1 h-full flex flex-col justify-end items-center">
              <span className="mb-2 font-display font-bold tabular-nums text-sm transition-all duration-300"
                style={{ color: on ? `rgb(${c})` : "rgba(255,255,255,0.7)", transform: on ? "translateY(-2px) scale(1.15)" : "none" }}>
                {r.count}
              </span>
              <motion.span className="w-full rounded-t-lg origin-bottom"
                initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                transition={{ duration: 0.9, delay: 0.6 + i * 0.08, ease: EASE }}
                style={{
                  height: `${Math.max(6, (r.count / max) * 100)}%`,
                  background: on ? `rgb(${c})` : `linear-gradient(180deg, rgba(${c},0.95), rgba(${c},0.35))`,
                  boxShadow: on ? `0 0 28px rgba(${c},0.55)` : "none",
                  transition: "background 0.3s, box-shadow 0.3s",
                }} />
              <span className="mt-3 font-display text-xs font-semibold tabular-nums transition-colors duration-300"
                style={{ color: on ? "#fff" : "rgba(255,255,255,0.5)" }}>{r.year}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
