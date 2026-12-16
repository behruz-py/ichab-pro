"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Cog } from "lucide-react";
import type { Service } from "@/types/api";
import { resolveIcon } from "@/components/ui/DynamicIcon";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { EASE } from "@/components/editorial/hooks";
import { tone } from "@/lib/tones";
import { serviceAnchor } from "@/components/services/ServiceChapters";

const SHOWN = 6;
const HIGHLIGHTS = 4;
type Loc = Record<string, string>;
const T = {
  more:   { uz: "Batafsil", ru: "Подробнее", en: "Details" },
  others: { uz: "Yana {n} ta ish turi", ru: "Ещё видов работ: {n}", en: "{n} more work types" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;
const num = (i: number) => String(i + 1).padStart(2, "0");

/** What an opened service shows: summary, first highlights, link to its chapter. */
function Body({ s, c, locale, compact }: { s: Service; c: string; locale: string; compact?: boolean }) {
  const items = s.highlights ?? [];
  const extra = items.length - HIGHLIGHTS;
  return (
    <>
      {s.short_description && (
        <p className={`${compact ? "type-small" : "type-body"} mt-3 max-w-xl`} style={{ color: "var(--content-secondary)" }}>{s.short_description}</p>
      )}
      {items.length > 0 && (
        <ul className="mt-5 grid gap-2.5 max-w-xl">
          {items.slice(0, HIGHLIGHTS).map((h, j) => (
            <li key={j} className="flex items-start gap-2.5">
              <span className="flex items-center justify-center rounded-md shrink-0 mt-0.5" style={{ width: 20, height: 20, background: `rgba(${c},0.16)` }}>
                <Check size={12} strokeWidth={3} style={{ color: `rgb(${c})` }} />
              </span>
              <span className="type-small first-letter:uppercase" style={{ color: "var(--content)" }}>{h}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
        <Link href={`/${locale}/services#${serviceAnchor(s)}`}
          className="group/link inline-flex items-center gap-2 text-sm font-semibold" style={{ color: `rgb(${c})` }}>
          {tr(T.more, locale)} <ArrowRight size={16} className="transition-transform duration-300 group-hover/link:translate-x-1" />
        </Link>
        {extra > 0 && <span className="type-caption" style={{ color: "var(--content-muted)" }}>{tr(T.others, locale).replace("{n}", String(extra))}</span>}
      </div>
    </>
  );
}

/**
 * Homepage services as expanding panels: on desktop a row of narrow vertical
 * panels where the hovered/focused one widens to show its summary and key
 * work types; on smaller screens a tap-to-open accordion. Each links to the
 * service's chapter on the services page. Brand tone per service.
 */
export function ServicesShowcase({
  index, label, locale, services, title, subtitle, viewAll,
}: {
  index: number; label: string; locale: string; services: Service[]; title: string; subtitle: string; viewAll: string;
}) {
  const shown = services.slice(0, SHOWN);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  if (!shown.length) return null;

  return (
    <section className="relative max-w-site mx-auto px-4 sm:px-6 lg:px-8 section">
      <div className="grid lg:grid-cols-12 gap-8 mb-12">
        <div className="lg:col-span-7">
          <SectionLabel index={index} label={label} />
          <h2 className="type-h2" style={{ color: "var(--content)" }}>{title}</h2>
        </div>
        <div className="lg:col-span-5 lg:self-end">
          <p className="type-body" style={{ color: "var(--content-secondary)" }}>{subtitle}</p>
          <Link href={`/${locale}/services`} className="group inline-flex items-center gap-2 mt-5 text-sm font-semibold" style={{ color: "var(--accent)" }}>
            {viewAll} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* ── Desktop: expanding panels ── */}
      <div className="hidden lg:flex gap-3 h-[480px]">
        {shown.map((s, i) => {
          const c = tone(i);
          const on = i === active;
          const Icon = resolveIcon(s.icon) ?? Cog;
          return (
            <div key={s.id} role="button" tabIndex={0} aria-expanded={on}
              onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(i); } }}
              className="relative overflow-hidden rounded-[24px] cursor-pointer outline-none focus-visible:ring-2"
              style={{
                flexGrow: on ? 6 : 1, flexBasis: 0, minWidth: 88,
                transition: "flex-grow 0.7s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s, border-color 0.4s",
                background: `linear-gradient(160deg, rgba(${c},${on ? 0.16 : 0.08}) 0%, transparent 60%), var(--surface-card)`,
                border: `1px solid rgba(${c},${on ? 0.45 : 0.18})`,
                boxShadow: on ? `0 24px 60px rgba(${c},0.20)` : "var(--card-shadow)",
              }}>
              {/* watermark icon */}
              <Icon aria-hidden strokeWidth={0.8} className="absolute -right-10 -bottom-10 transition-all duration-700"
                style={{ width: 260, height: 260, color: `rgba(${c},${on ? 0.12 : 0.06})` }} />

              <div className="relative h-full flex flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display font-bold tabular-nums text-2xl" style={{ color: `rgb(${c})` }}>{num(i)}</span>
                  <span className={`flex items-center justify-center w-11 h-11 rounded-2xl shrink-0 transition-opacity duration-300 ${on ? "opacity-100" : "opacity-0"}`}
                    style={{ background: `rgba(${c},0.14)` }}>
                    <Icon size={20} style={{ color: `rgb(${c})` }} />
                  </span>
                </div>

                {/* collapsed: vertical title */}
                <span aria-hidden={on}
                  className={`absolute left-1/2 bottom-6 font-display font-semibold text-[17px] leading-snug transition-opacity duration-300 ${on ? "opacity-0" : "opacity-100 delay-200"}`}
                  style={{ writingMode: "vertical-rl", transform: "translateX(-50%) rotate(180deg)", color: "var(--content-secondary)", height: 360 }}>
                  {s.name}
                </span>

                {/* expanded: full content */}
                <AnimatePresence>
                  {on && (
                    <motion.div key="body" className="mt-auto min-w-[340px]"
                      initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, delay: 0.25, ease: EASE }}>
                      <h3 className="type-h3 first-letter:uppercase max-w-xl" style={{ color: "var(--content)" }}>{s.name}</h3>
                      <Body s={s} c={c} locale={locale} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Phones / tablets: accordion ── */}
      <ol className="lg:hidden" style={{ borderTop: "1px solid var(--border)" }}>
        {shown.map((s, i) => {
          const c = tone(i);
          const isOpen = open === i;
          return (
            <li key={s.id} style={{ borderBottom: "1px solid var(--border)" }}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}
                className="w-full grid grid-cols-[auto,1fr,auto] gap-4 items-start py-5 text-left">
                <span className="font-display font-bold tabular-nums text-lg leading-tight" style={{ color: `rgb(${c})` }}>{num(i)}</span>
                <span className="type-h4 first-letter:uppercase" style={{ color: "var(--content)" }}>{s.name}</span>
                <ChevronDown size={20} className="mt-1 transition-transform duration-300" style={{ color: isOpen ? `rgb(${c})` : "var(--content-muted)", transform: isOpen ? "rotate(180deg)" : "none" }} />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div key="b" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                    <div className="pb-6 pl-10">
                      <Body s={s} c={c} locale={locale} compact />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
