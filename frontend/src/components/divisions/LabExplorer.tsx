"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FlaskConical, Wrench } from "lucide-react";
import type { Division } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { tone } from "@/lib/tones";
import { EASE } from "@/components/editorial/hooks";
import { PillLink } from "@/components/editorial/PillLink";

export interface LabService { id: number; name: string }

type Loc = Record<string, string>;
const T = {
  lab:      { uz: "Laboratoriya", ru: "Лаборатория", en: "Laboratory" },
  services: { uz: "Xizmatlari", ru: "Услуги", en: "Services" },
  count:    { uz: "{n} ta xizmat", ru: "Услуг: {n}", en: "{n} services" },
  open:     { uz: "Laboratoriya sahifasi", ru: "Страница лаборатории", en: "Laboratory page" },
  contact:  { uz: "Bog'lanish", ru: "Связаться", en: "Contact" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

function Cover({ div, sizes, priority }: { div: Division; sizes: string; priority?: boolean }) {
  const [ok, setOk] = useState(true);
  return div.cover_image && ok ? (
    <Image src={mediaUrl(div.cover_image)} alt={div.name} fill sizes={sizes} priority={priority}
      onError={() => setOk(false)} className="object-cover" />
  ) : (
    <div className="absolute inset-0 flex items-center justify-center" style={{ background: "linear-gradient(150deg,#0b1830,#050c1a)" }}>
      <FlaskConical size={96} strokeWidth={0.8} style={{ color: "rgba(var(--accent-rgb),0.6)" }} />
    </div>
  );
}

function ServiceChips({ list, locale, c }: { list: LabService[]; locale: string; c: string }) {
  if (!list.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {list.map((s) => (
        <li key={s.id}>
          <Link href={`/${locale}/services`}
            className="inline-flex items-start gap-2 rounded-xl px-3.5 py-2 type-small font-medium transition-colors duration-300 hover:text-[var(--content)]"
            style={{ background: `rgba(${c},0.10)`, border: `1px solid rgba(${c},0.25)`, color: "var(--content-secondary)" }}>
            <Wrench size={13} className="mt-[5px] shrink-0" style={{ color: `rgb(${c})` }} />
            <span className="first-letter:uppercase">{s.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Laboratories as a showroom: an index of full official names on the left
 * drives a large stage on the right (cover photo, description and the
 * services that laboratory provides). Hover or keyboard focus selects;
 * a click opens the laboratory page. Phones get one full card per lab.
 */
export function LabExplorer({ divisions, services, locale }: {
  divisions: Division[]; services: Record<number, LabService[]>; locale: string;
}) {
  const [active, setActive] = useState(0);
  if (!divisions.length) return null;
  const d = divisions[active];
  const c = tone(active);
  const num = (i: number) => String(i + 1).padStart(2, "0");
  const countLabel = (n: number) => tr(T.count, locale).replace("{n}", String(n));

  return (
    <>
      {/* ── Desktop: index + stage ── */}
      <div className="hidden lg:grid grid-cols-12 gap-10 xl:gap-14 items-start">
        {/* bottom margin lengthens the grid row so the sticky stage stays fully
            in view while the last rows are hovered */}
        <ol className="col-span-5 mb-40" style={{ borderTop: "1px solid var(--border)" }}>
          {divisions.map((div, i) => {
            const on = i === active;
            const ci = tone(i);
            const n = services[div.id]?.length ?? 0;
            return (
              <li key={div.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <Link href={`/${locale}/divisions/${div.slug}`}
                  onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
                  className="group relative grid grid-cols-[2.5rem,1fr,auto] gap-4 items-start py-5 pl-4 pr-3 transition-colors duration-300"
                  style={{ background: on ? `rgba(${ci},0.07)` : "transparent" }}>
                  <span aria-hidden className="absolute left-0 top-0 bottom-0 w-[3px] origin-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ background: `rgb(${ci})`, transform: on ? "scaleY(1)" : "scaleY(0)" }} />
                  <span className="font-display font-bold tabular-nums text-sm pt-1 transition-colors duration-300"
                    style={{ color: on ? `rgb(${ci})` : "var(--content-muted)" }}>{num(i)}</span>
                  <span>
                    <span className="block type-h4 first-letter:uppercase transition-colors duration-300"
                      style={{ color: on ? "var(--content)" : "var(--content-secondary)" }}>{div.name}</span>
                    {n > 0 && (
                      <span className="block type-caption mt-1.5" style={{ color: `rgb(${ci})` }}>{countLabel(n)}</span>
                    )}
                  </span>
                  <ArrowUpRight size={18} className="mt-1 transition-all duration-300"
                    style={{ color: on ? `rgb(${ci})` : "var(--content-muted)", transform: on ? "rotate(45deg)" : "none" }} />
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="col-span-7 sticky top-24">
          <div className="relative overflow-hidden rounded-[28px] aspect-[2/1]"
            style={{ background: "#050c1a", boxShadow: `0 30px 80px rgba(${c},0.22), 0 10px 30px rgba(0,0,0,0.18)` }}>
            <AnimatePresence initial={false}>
              <motion.div key={d.id} className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: EASE }}>
                <Cover div={d} sizes="(max-width:1280px) 58vw, 720px" priority={active === 0} />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to top, rgba(3,8,20,0.9) 0%, rgba(3,8,20,0.25) 50%, transparent 75%)" }} />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={d.id} className="absolute inset-x-0 bottom-0 p-6 xl:p-8 text-white"
                initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: EASE }}>
                <span className="inline-block mb-3 px-2.5 py-1 rounded-md font-display text-xs font-bold uppercase tracking-[0.14em]"
                  style={{ background: `rgb(${c})`, color: "var(--on-tone)" }}>
                  {tr(T.lab, locale)} · {num(active)}
                </span>
                <h3 className="type-h3 first-letter:uppercase max-w-2xl">{d.name}</h3>
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={d.id} className="mt-6"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}>
              {d.short_description && (
                <p className="type-body measure line-clamp-3" style={{ color: "var(--content-secondary)" }}>{d.short_description}</p>
              )}
              {(services[d.id]?.length ?? 0) > 0 && (
                <>
                  <p className="type-caption uppercase tracking-[0.18em] font-bold mt-5 mb-3" style={{ color: "var(--content-muted)" }}>{tr(T.services, locale)}</p>
                  <ServiceChips list={services[d.id]} locale={locale} c={c} />
                </>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <PillLink href={`/${locale}/divisions/${d.slug}`}>{tr(T.open, locale)}</PillLink>
                <Link href={`/${locale}/contact`} className="group inline-flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--accent)" }}>
                  {tr(T.contact, locale)} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ── Phones / tablets: one full card per lab ── */}
      <ol className="lg:hidden grid gap-6 md:grid-cols-2">
        {divisions.map((div, i) => {
          const ci = tone(i);
          return (
            <motion.li key={div.id}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px 0px" }}
              transition={{ duration: 0.6, ease: EASE }}
              className="rounded-[24px] overflow-hidden flex flex-col"
              style={{ background: "var(--surface-card)", border: `1px solid rgba(${ci},0.2)`, boxShadow: "var(--card-shadow)" }}>
              <Link href={`/${locale}/divisions/${div.slug}`} className="relative block aspect-[16/10]">
                <Cover div={div} sizes="(max-width:768px) 100vw, 50vw" priority={i < 2} />
                <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(3,8,20,0.75), transparent 55%)" }} />
                <span className="absolute left-4 bottom-4 px-2.5 py-1 rounded-md font-display text-xs font-bold uppercase tracking-[0.14em]"
                  style={{ background: `rgb(${ci})`, color: "var(--on-tone)" }}>
                  {tr(T.lab, locale)} · {num(i)}
                </span>
              </Link>
              <div className="p-5 sm:p-6 flex flex-col gap-4 flex-1">
                <Link href={`/${locale}/divisions/${div.slug}`}>
                  <h3 className="type-h4 first-letter:uppercase" style={{ color: "var(--content)" }}>{div.name}</h3>
                </Link>
                {div.short_description && (
                  <p className="type-small line-clamp-3" style={{ color: "var(--content-secondary)" }}>{div.short_description}</p>
                )}
                <ServiceChips list={services[div.id] ?? []} locale={locale} c={ci} />
                <Link href={`/${locale}/divisions/${div.slug}`} className="mt-auto inline-flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--accent)" }}>
                  {tr(T.open, locale)} <ArrowRight size={16} />
                </Link>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </>
  );
}
