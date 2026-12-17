"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Cog, Expand, FlaskConical } from "lucide-react";
import type { Service } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { tone } from "@/lib/tones";
import { resolveIcon } from "@/components/ui/DynamicIcon";
import { EASE } from "@/components/editorial/hooks";
import { PillLink } from "@/components/editorial/PillLink";
import { Lightbox } from "@/components/ui/Lightbox";
import { ServiceNav } from "./ServiceNav";

type Loc = Record<string, string>;
const T = {
  includes: { uz: "Nimalar kiradi", ru: "Что входит", en: "What's included" },
  request:  { uz: "Bu xizmatni so'rash", ru: "Запросить услугу", en: "Request this service" },
  provider: { uz: "Bajaruvchi", ru: "Исполнитель", en: "Provided by" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

export const serviceAnchor = (s: Service) => `svc-${s.slug}`;
/** Cover first, then the gallery (API orders it main-first), without duplicates. */
const imagesOf = (s: Service) =>
  [...new Set([s.cover_image, ...(s.images ?? []).map((i) => i.image)].filter((x): x is string => !!x))];

/**
 * Service photos: a stage with a blurred fill behind the photo (so any
 * aspect ratio looks intentional), prev/next arrows and a counter when there
 * are several, a thumbnail strip, and a full-screen lightbox on click.
 * Photos that fail to load drop out.
 */
function ServiceGallery({ srcs, name, c }: { srcs: string[]; name: string; c: string }) {
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const list = srcs.filter((x) => !failed.has(x));
  const [active, setActive] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  if (!list.length) return null;
  const i = Math.min(active, list.length - 1);
  const cur = mediaUrl(list[i]);
  const many = list.length > 1;
  const go = (d: number) => setActive((i + d + list.length) % list.length);
  const drop = (src: string) => setFailed((f) => new Set(f).add(src));

  return (
    <motion.div className="mb-8" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: EASE }}>
      <div className="group relative aspect-[16/9] rounded-[24px] overflow-hidden"
        style={{ background: `radial-gradient(ellipse 60% 60% at 50% 50%, rgba(${c},0.22), transparent 72%), var(--surface-card)`, border: `1px solid rgba(${c},0.2)` }}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={cur} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
            <Image src={cur} alt="" aria-hidden fill sizes="200px" className="object-cover scale-110 blur-2xl opacity-35" />
            <Image src={cur} alt={`${name} — ${i + 1}`} fill sizes="(max-width:1024px) 100vw, 680px" onError={() => drop(list[i])}
              className="object-contain p-4 sm:p-6 drop-shadow-[0_24px_28px_rgba(0,0,0,0.25)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]" />
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={() => setLightbox(i)} aria-label={name}
          className="absolute inset-0 z-10 cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4" style={{ outlineColor: `rgb(${c})` }} />
        <span aria-hidden className="absolute top-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
          <Expand size={16} />
        </span>
        {many && (
          <>
            {([[-1, ChevronLeft, "left-3"], [1, ChevronRight, "right-3"]] as const).map(([d, Icon, pos]) => (
              <button key={d} type="button" onClick={() => go(d)} aria-label={d < 0 ? "Previous" : "Next"}
                className={`absolute ${pos} top-1/2 -translate-y-1/2 z-20 flex items-center justify-center w-10 h-10 rounded-full bg-black/45 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity`}>
                <Icon size={20} />
              </button>
            ))}
            <span className="absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/50 text-white text-xs font-display font-bold tabular-nums pointer-events-none">
              {i + 1} / {list.length}
            </span>
          </>
        )}
      </div>

      {many && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {list.map((src, j) => (
            <button key={src} type="button" onClick={() => setActive(j)} aria-label={`${name} — ${j + 1}`} aria-pressed={j === i}
              className="relative shrink-0 w-20 h-14 sm:w-24 sm:h-16 rounded-xl overflow-hidden transition-all duration-300"
              style={{ background: "var(--surface-card)", border: j === i ? `2px solid rgb(${c})` : "1px solid var(--border)", opacity: j === i ? 1 : 0.6 }}>
              <Image src={mediaUrl(src)} alt="" fill sizes="96px" className="object-cover" onError={() => drop(src)} />
            </button>
          ))}
        </div>
      )}

      <Lightbox items={list.map((src) => ({ src: mediaUrl(src), title: name }))} index={lightbox}
        onClose={() => setLightbox(null)} onNavigate={(n) => { setLightbox(n); setActive(n); }} />
    </motion.div>
  );
}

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
  const photos = imagesOf(s);
  const n = String(i + 1).padStart(2, "0");
  const items = s.highlights ?? [];

  return (
    <article id={serviceAnchor(s)} className="scroll-mt-36 min-[1400px]:scroll-mt-24 grid lg:grid-cols-12 gap-10 lg:gap-14 section" style={{ borderTop: "1px solid var(--border)" }}>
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

      {/* Right: photos (when there are any) and the checklist */}
      <div className="lg:col-span-7">
        {photos.length > 0 && <ServiceGallery srcs={photos} name={s.name} c={c} />}
        {items.length > 0 && (
          <>
            <p className="type-caption uppercase tracking-[0.18em] font-bold mb-4" style={{ color: "var(--content-muted)" }}>{tr(T.includes, locale)}</p>
            {/* Hover styling lives in globals.css (.svc-list / .svc-item): the
                hovered item lifts and takes the service tone, siblings dim. */}
            <ul className="svc-list grid sm:grid-cols-2 gap-3">
              {items.map((h, j) => (
                <motion.li key={j}
                  initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-30px" }}
                  transition={{ duration: 0.5, delay: (j % 6) * 0.05, ease: EASE }}>
                  <div className="svc-item h-full flex items-start gap-3 rounded-2xl p-4" style={{ "--c": c } as React.CSSProperties}>
                    <span className="svc-check flex items-center justify-center rounded-lg shrink-0 mt-0.5" style={{ width: 22, height: 22 }}>
                      <Check size={13} strokeWidth={3} />
                    </span>
                    <span className="svc-text type-small first-letter:uppercase">{h}</span>
                  </div>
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
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref}>
      <ServiceNav services={services} containerRef={ref} />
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
