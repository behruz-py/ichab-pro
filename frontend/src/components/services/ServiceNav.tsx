"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { Service } from "@/types/api";
import { tone } from "@/lib/tones";

const num = (i: number) => String(i + 1).padStart(2, "0");
const anchorOf = (s: Service) => `svc-${s.slug}`;

/**
 * Sticky navigation for the services chapters.
 * - ≥1400px: a fixed rail at the left edge — numbered stops joined by a line
 *   that fills with reading progress; hovering a stop shows the full name.
 * - Narrower: a bar under the header with "NN · name" chips and a thin
 *   progress line; the active chip keeps itself scrolled into view.
 * Both appear only while the chapters are on screen.
 */
export function ServiceNav({ services, containerRef }: { services: Service[]; containerRef: RefObject<HTMLElement> }) {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [inside, setInside] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  // Which chapter is in the middle of the screen.
  useEffect(() => {
    const els = services.map((s) => document.getElementById(anchorOf(s))).filter((e): e is HTMLElement => !!e);
    const obs = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
    }, { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [services]);

  // Reading progress through the chapters, and whether we're inside them.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setInside(r.top < vh * 0.6 && r.bottom > vh * 0.4);
      const total = r.height - vh * 0.5;
      setProgress(Math.min(1, Math.max(0, (vh * 0.5 - r.top) / Math.max(1, total))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [containerRef]);

  // Keep the active chip visible in the horizontal strip.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (!strip || !chip) return;
    const left = chip.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + chip.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: left - 16, behavior: "smooth" });
    }
  }, [active]);

  if (services.length < 2) return null;
  const go = (i: number) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(anchorOf(services[i]))?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${anchorOf(services[i])}`);
  };
  const shown = inside ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 pointer-events-none";

  return (
    <>
      {/* ── Wide screens: left rail ── */}
      <nav aria-label="Services"
        className={`hidden min-[1400px]:flex fixed left-5 top-1/2 -translate-y-1/2 z-30 transition-opacity duration-500 ${shown}`}>
        <div className="relative flex flex-col gap-5 py-1">
          <span aria-hidden className="absolute left-[19px] top-3 bottom-3 w-px" style={{ background: "var(--border)" }} />
          <span aria-hidden className="absolute left-[19px] top-3 w-px origin-top transition-[height] duration-150"
            style={{ height: `calc((100% - 24px) * ${progress})`, background: "var(--hero-accent-gradient)" }} />
          {services.map((s, i) => {
            const c = tone(i);
            const on = i === active;
            return (
              <a key={s.id} href={`#${anchorOf(s)}`} onClick={go(i)} aria-current={on ? "true" : undefined}
                className="group relative flex items-center">
                <span className="relative z-10 flex items-center justify-center w-10 h-10 rounded-full font-display text-xs font-bold tabular-nums transition-all duration-300"
                  style={on
                    ? { background: `rgb(${c})`, color: "var(--on-tone)", boxShadow: `0 6px 18px rgba(${c},0.35)` }
                    : { background: "var(--surface-card)", color: "var(--content-muted)", border: "1px solid var(--border)" }}>
                  {num(i)}
                </span>
                {/* full name on hover/focus */}
                <span className="absolute left-12 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium opacity-0 -translate-x-1 pointer-events-none transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 first-letter:uppercase"
                  style={{ background: "var(--panel-bg)", color: "var(--content)", border: "1px solid var(--border)", boxShadow: "var(--card-shadow)" }}>
                  {s.name}
                </span>
              </a>
            );
          })}
        </div>
      </nav>

      {/* ── Narrower screens: bar under the header ── */}
      <nav aria-label="Services"
        className={`min-[1400px]:hidden fixed left-0 right-0 top-16 z-30 transition-all duration-300 ${inside ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"}`}
        style={{ background: "rgba(var(--surface-rgb),0.92)", backdropFilter: "blur(14px)", borderBottom: "1px solid var(--border)" }}>
        <div ref={stripRef} className="flex gap-2 overflow-x-auto px-4 sm:px-6 py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {services.map((s, i) => {
            const c = tone(i);
            const on = i === active;
            return (
              <a key={s.id} data-i={i} href={`#${anchorOf(s)}`} onClick={go(i)} aria-current={on ? "true" : undefined}
                className="shrink-0 inline-flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 text-sm font-medium transition-colors duration-300 max-w-[78vw]"
                style={on ? { background: `rgba(${c},0.14)`, color: "var(--content)", border: `1px solid rgba(${c},0.45)` }
                          : { color: "var(--content-secondary)", border: "1px solid var(--border)" }}>
                <span className="flex items-center justify-center w-6 h-6 rounded-full font-display text-xs font-bold tabular-nums shrink-0"
                  style={on ? { background: `rgb(${c})`, color: "var(--on-tone)" } : { background: "var(--surface-secondary)", color: "var(--content-muted)" }}>
                  {num(i)}
                </span>
                <span className="truncate first-letter:uppercase">{s.name}</span>
              </a>
            );
          })}
        </div>
        <span aria-hidden className="absolute left-0 bottom-0 h-[2px] transition-[width] duration-150"
          style={{ width: `${progress * 100}%`, background: "var(--hero-accent-gradient)" }} />
      </nav>
    </>
  );
}
