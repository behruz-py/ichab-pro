"use client";

import { useRef, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useLocale } from "next-intl";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import type { Partner } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { fadeUp, VIEWPORT } from "@/lib/motion";
import { SectionLabel } from "@/components/editorial/SectionLabel";

type Loc = Record<string, string>;
const EYEBROW: Loc = { uz: "Hamkorlar", ru: "Партнёры", en: "Partners" };
const ALL: Loc = { uz: "Barcha hamkorlar", ru: "Все партнёры", en: "All partners" };
const TRUST: Loc = { uz: "ishonchli hamkor kompaniya", ru: "надёжных компаний-партнёров", en: "trusted partner companies" };

// ── Card dimensions ─────────────────────────────────────────────────────────
const CARD_W  = 236;
const CARD_H  = 108;
const GAP     = 24;
const STRIDE  = CARD_W + GAP;  // 282 px
const SPEED   = 0.50;

// ── Coverflow math ──────────────────────────────────────────────────────────
// The fade distance follows the stage width, so phones show the neighbours
// too (a fixed 900px fade left a single logo on a 390px screen).
const ACTIVE_DIST = STRIDE * 0.32;  // ~85 px — "spotlight" threshold

// Gentle spotlight: the centre logo is lifted, the rest stay legible —
// slightly smaller and muted, never blurred.
function cfScale  (t: number) { return 1.05 - Math.pow(t, 0.8) * 0.20; }
function cfOpacity(t: number) { return 1.00 - t * 0.45; }

const SHADOW_ACTIVE = [
  "0 0 0 2.5px rgba(var(--accent-rgb),0.72)",
  "0 0 28px rgba(var(--accent-rgb),0.32)",
  "0 8px 40px rgba(var(--accent-2-rgb),0.14)",
].join(", ");

const SHADOW_NORMAL = "0 4px 24px rgba(var(--accent-2-rgb),0.10), 0 1px 4px rgba(var(--accent-2-rgb),0.06)";

interface Props {
  index: number;
  partners: Partner[];
  title: string;
  subtitle: string;
}

export function PartnersMarquee({ index, partners, title, subtitle }: Props) {
  const locale = useLocale();
  const t = (o: Loc) => o[locale] ?? o.uz;
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef     = useRef<HTMLDivElement>(null);
  const offsetRef    = useRef(0);
  const rafRef       = useRef<number>(0);
  const pausedRef    = useRef(false);

  const count   = partners.length;
  const loopLen = count * STRIDE;
  const REPEAT  = Math.max(40, Math.ceil(6000 / STRIDE));
  const items   = Array.from({ length: REPEAT }, (_, i) => partners[i % count]);

  useEffect(() => {
    const container = containerRef.current;
    const track     = trackRef.current;
    if (!container || !track || count === 0) return;

    const containerEl: HTMLDivElement = container;
    const trackEl: HTMLDivElement     = track;

    offsetRef.current = Math.floor(REPEAT / 2) * STRIDE;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function tick() {
      if (!pausedRef.current && !still) {
        offsetRef.current += SPEED;
        if (offsetRef.current > loopLen * 2000) offsetRef.current -= loopLen * 1000;
      }

      const rect  = containerEl.getBoundingClientRect();
      const cw    = rect.width;
      const cx    = cw / 2;
      const maxDist = Math.max(cw * 0.6, STRIDE * 1.6);
      const trackX = cx - CARD_W / 2 - offsetRef.current;

      trackEl.style.transform = `translateX(${trackX.toFixed(2)}px)`;

      const cards = trackEl.children;
      for (let i = 0; i < cards.length; i++) {
        const cardScreenCX = i * STRIDE + CARD_W / 2 + trackX;
        const dist         = Math.abs(cardScreenCX - cx);
        const t            = Math.min(dist / maxDist, 1);
        const isActive     = dist < ACTIVE_DIST;

        const scale   = cfScale(t);
        const opacity = cfOpacity(t);

        // logo wall: the centre card is in full colour, the rest partly muted
        const gray = Math.min(0.7, t * 1.2);
        const el = cards[i] as HTMLElement;
        el.style.transform  = `scale(${scale.toFixed(3)})`;
        el.style.opacity    = opacity.toFixed(3);
        el.style.filter     = `grayscale(${gray.toFixed(2)})`;
        el.style.zIndex     = String(Math.max(0, Math.round((1 - t) * 100)));
        el.style.boxShadow  = isActive ? SHADOW_ACTIVE : SHADOW_NORMAL;
      }

      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);

    const onEnter = () => { pausedRef.current = true; };
    const onLeave = () => { pausedRef.current = false; };
    containerEl.addEventListener("mouseenter", onEnter);
    containerEl.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(rafRef.current);
      containerEl.removeEventListener("mouseenter", onEnter);
      containerEl.removeEventListener("mouseleave", onLeave);
    };
  }, [count, loopLen, REPEAT]);

  if (count === 0) return null;

  return (
    <section className="section">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={VIEWPORT}
        className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 mb-10 grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <SectionLabel index={index} label={t(EYEBROW)} />
          <h2 className="type-h2" style={{ color: "var(--content)" }}>{title}</h2>
        </div>
        <div className="lg:col-span-5 lg:self-end">
          <p className="type-body" style={{ color: "var(--content-secondary)" }}>{subtitle}</p>
          <Link href={`/${locale}/partners`} className="group inline-flex items-center gap-2 mt-5 text-sm font-semibold" style={{ color: "var(--accent)" }}>
            {t(ALL)} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </motion.div>

      {/* ── Coverflow stage ─────────────────────────────────────────────── */}
      <div
        className="relative w-full overflow-hidden"
        style={{ height: `${CARD_H + 52}px` }}
      >
        {/* Center depth glow */}
        <div className="pointer-events-none absolute inset-0 z-0"
          style={{ background: "radial-gradient(ellipse 36% 130% at 50% 50%, rgba(var(--accent-rgb),0.12), transparent 70%)" }} />

        {/* Edge fades */}
        <div
          className="pointer-events-none absolute left-0 top-0 h-full w-10 sm:w-32 lg:w-48 z-20"
          style={{ background: "linear-gradient(to right, rgba(var(--surface-rgb),1) 10%, transparent 100%)" }}
        />
        <div
          className="pointer-events-none absolute right-0 top-0 h-full w-10 sm:w-32 lg:w-48 z-20"
          style={{ background: "linear-gradient(to left, rgba(var(--surface-rgb),1) 10%, transparent 100%)" }}
        />

        {/* Spotlight glow line under center card */}
        <div
          className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-10"
          style={{
            width:        `${CARD_W + 60}px`,
            height:       "6px",
            background:   "radial-gradient(ellipse, rgba(var(--accent-rgb),0.55) 0%, transparent 75%)",
            borderRadius: "3px",
            filter:       "blur(2px)",
          }}
        />

        {/* Track */}
        <div ref={containerRef} className="absolute inset-0">
          <div
            ref={trackRef}
            className="absolute flex items-center"
            style={{ top: "18px", left: 0, gap: `${GAP}px`, willChange: "transform" }}
          >
            {items.map((partner, i) => (
              <div
                key={i}
                style={{
                  width:           `${CARD_W}px`,
                  height:          `${CARD_H}px`,
                  flexShrink:      0,
                  background:      "#FFFFFF",
                  borderRadius:    "16px",
                  display:         "flex",
                  alignItems:      "center",
                  justifyContent:  "center",
                  padding:         "10px 14px",
                  willChange:      "transform, opacity, filter, box-shadow",
                  transformOrigin: "center center",
                  overflow:        "hidden",
                }}
              >
                {partner.logo ? (
                  <Image
                    src={mediaUrl(partner.logo)}
                    alt={partner.name}
                    width={224}
                    height={96}
                    className="object-contain"
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    draggable={false}
                  />
                ) : (
                  <span style={{ color: "var(--content)", fontWeight: 700, fontSize: "15px", textAlign: "center" }}>
                    {partner.name}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Trust badge ─────────────────────────────────────────────────── */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={VIEWPORT}
        className="mt-10 flex items-center justify-center"
      >
        <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full glass-card"
          style={{ border: "1px solid rgba(var(--accent-rgb),0.25)", boxShadow: "var(--card-shadow)" }}>
          <ShieldCheck size={18} style={{ color: "var(--accent)" }} />
          <span style={{ color: "var(--content-secondary)", fontSize: "13.5px" }}>
            <span className="font-display font-extrabold tabular-nums" style={{ color: "var(--content)", fontSize: "18px" }}>{count}+</span>
            {" "}{t(TRUST)}
          </span>
        </div>
      </motion.div>

    </section>
  );
}
