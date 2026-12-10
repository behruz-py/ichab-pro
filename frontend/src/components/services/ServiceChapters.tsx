"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { ArrowUpRight, Check, Cog, FlaskConical } from "lucide-react";
import type { Service } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { tone } from "@/lib/tones";
import { resolveIcon } from "@/components/ui/DynamicIcon";
import { EASE } from "@/components/editorial/hooks";
import { PillLink } from "@/components/editorial/PillLink";

type Loc = Record<string, string>;
const T = {
  includes: { uz: "Nimalar kiradi", ru: "Что входит", en: "What's included" },
  request:  { uz: "Bu xizmatni so'rash", ru: "Запросить услугу", en: "Request this service" },
  provider: { uz: "Bajaruvchi", ru: "Исполнитель", en: "Provided by" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

export const serviceAnchor = (s: Service) => `svc-${s.slug}`;
const imageOf = (s: Service) => s.cover_image || s.images?.find((i) => i.is_main)?.image || s.images?.[0]?.image || null;

/** Big outline numeral that fills with the tone when it scrolls into view. */
function Numeral({ n, c }: { n: string; c: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className="type-numeral relative inline-block select-none" aria-hidden>
      <span style={{ WebkitTextStroke: `1.5px rgba(${c},0.55)`, WebkitTextFillColor: "transparent", color: "transparent" }}>{n}</span>
      <motion.span className="absolute inset-0" style={{ color: `rgb(${c})` }}
        initial={{ clipPath: "inset(100% 0 0 0)" }} animate={inView ? { clipPath: "inset(0% 0 0 0)" } : {}}
        transition={{ duration: 1.1, ease: EASE }}>{n}</motion.span>
    </span>
  );
}

function Chapter({ s, i, locale, divisionSlug }: { s: Service; i: number; locale: string; divisionSlug?: string }) {
  const c = tone(i);
  const Icon = resolveIcon(s.icon) ?? Cog;
  const [imgOk, setImgOk] = useState(true);
  const img = imgOk ? imageOf(s) : null;
  const n = String(i + 1).padStart(2, "0");
  const items = s.highlights ?? [];

  return (
    <article id={serviceAnchor(s)} className="scroll-mt-28 grid lg:grid-cols-12 gap-10 lg:gap-14 section" style={{ borderTop: "1px solid var(--border)" }}>
      {/* Left: identity, sticky while the checklist scrolls */}
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <div className="flex items-end justify-between gap-6 mb-6">
            <Numeral n={n} c={c} />
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl shrink-0"
              style={{ background: `rgba(${c},0.12)`, border: `1px solid rgba(${c},0.3)` }}>
              <Icon size={26} style={{ color: `rgb(${c})` }} />
            </span>
          </div>
          <h2 className="type-h3 first-letter:uppercase" style={{ color: "var(--content)" }}>{s.name}</h2>
          {s.short_description && (
            <p className="type-body mt-4" style={{ color: "var(--content-secondary)" }}>{s.short_description}</p>
          )}
          {s.division_name && (
            <div className="mt-6 pt-5" style={{ borderTop: "1px solid var(--border-subtle)" }}>
              <p className="type-caption uppercase tracking-[0.16em] font-bold mb-1.5" style={{ color: "var(--content-muted)" }}>{tr(T.provider, locale)}</p>
              {divisionSlug ? (
                <Link href={`/${locale}/divisions/${divisionSlug}`} className="group inline-flex items-start gap-2 type-small font-semibold first-letter:uppercase hover:underline"
                  style={{ color: "var(--content)" }}>
                  <FlaskConical size={15} className="mt-1 shrink-0" style={{ color: `rgb(${c})` }} />
                  <span className="first-letter:uppercase">{s.division_name}</span>
                </Link>
              ) : (
                <p className="type-small font-semibold first-letter:uppercase" style={{ color: "var(--content)" }}>{s.division_name}</p>
              )}
            </div>
          )}
          <div className="mt-8">
            <PillLink href={`/${locale}/contact?service=${encodeURIComponent(s.name)}`}>{tr(T.request, locale)}</PillLink>
          </div>
        </div>
      </div>

      {/* Right: photo (when there is one) and the checklist */}
      <div className="lg:col-span-7">
        {img && (
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="group relative aspect-[16/9] rounded-[24px] overflow-hidden mb-8"
            style={{ background: `radial-gradient(ellipse 60% 60% at 50% 50%, rgba(${c},0.22), transparent 72%), var(--surface-card)`, border: `1px solid rgba(${c},0.2)` }}>
            <Image src={mediaUrl(img)} alt={s.name} fill sizes="(max-width:1024px) 100vw, 680px" onError={() => setImgOk(false)}
              className="object-contain p-6 drop-shadow-[0_24px_28px_rgba(0,0,0,0.25)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
          </motion.div>
        )}
        {items.length > 0 && (
          <>
            <p className="type-caption uppercase tracking-[0.18em] font-bold mb-4" style={{ color: "var(--content-muted)" }}>{tr(T.includes, locale)}</p>
            <ul className="grid sm:grid-cols-2 gap-3">
              {items.map((h, j) => (
                <motion.li key={j}
                  initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.5, delay: (j % 6) * 0.05, ease: EASE }}
                  className="group flex items-start gap-3 rounded-2xl p-4 transition-colors duration-300"
                  style={{ background: "var(--surface-card)", border: "1px solid var(--border-subtle)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = `rgba(${c},0.45)`; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}>
                  <span className="flex items-center justify-center rounded-lg shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-110"
                    style={{ width: 22, height: 22, background: `rgba(${c},0.15)` }}>
                    <Check size={13} strokeWidth={3} style={{ color: `rgb(${c})` }} />
                  </span>
                  <span className="type-small first-letter:uppercase" style={{ color: "var(--content)" }}>{h}</span>
                </motion.li>
              ))}
            </ul>
          </>
        )}
      </div>
    </article>
  );
}

/**
 * The services page body: one "chapter" per service — a sticky identity
 * column (filling numeral, icon, name, summary, provider lab, request CTA)
 * beside the photo and the full checklist of what the service includes.
 */
export function ServiceChapters({ services, locale, divisionSlugs }: {
  services: Service[]; locale: string; divisionSlugs: Record<number, string>;
}) {
  return (
    <div>
      {services.map((s, i) => (
        <Chapter key={s.id} s={s} i={i} locale={locale} divisionSlug={s.division != null ? divisionSlugs[s.division] : undefined} />
      ))}
    </div>
  );
}

/** Hero aside: a numbered table of contents that jumps to each chapter. */
export function ServiceIndex({ services }: { services: Service[] }) {
  return (
    <ol className="rounded-[24px] p-3 backdrop-blur-md" style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.12)" }}>
      {services.map((s, i) => {
        const c = tone(i);
        const Icon = resolveIcon(s.icon) ?? Cog;
        return (
          <li key={s.id}>
            <a href={`#${serviceAnchor(s)}`}
              className="group flex items-center gap-4 rounded-2xl px-4 py-3.5 transition-colors duration-300 hover:bg-white/[0.06]">
              <span className="font-display font-bold tabular-nums text-sm w-6" style={{ color: `rgb(${c})` }}>{String(i + 1).padStart(2, "0")}</span>
              <span className="flex items-center justify-center w-9 h-9 rounded-xl shrink-0" style={{ background: `rgba(${c},0.16)` }}>
                <Icon size={17} style={{ color: `rgb(${c})` }} />
              </span>
              <span className="flex-1 text-[15px] font-medium leading-snug text-white/80 group-hover:text-white first-letter:uppercase">{s.name}</span>
              <ArrowUpRight size={16} className="shrink-0 text-white/40 transition-all duration-300 group-hover:text-white group-hover:rotate-45" />
            </a>
          </li>
        );
      })}
    </ol>
  );
}
