"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Award, Check, User, Cog, Expand,
  ChevronDown, Wrench, FlaskConical,
} from "lucide-react";
import { resolveIcon } from "@/components/ui/DynamicIcon";
import { TiltCard } from "@/components/ui/TiltCard";
import { Lightbox, type LightboxItem } from "@/components/ui/Lightbox";
import { PillLink } from "@/components/editorial/PillLink";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { EASE, useCountUp } from "@/components/editorial/hooks";
import { tone } from "@/lib/tones";
import type {
  DivisionStat, Service, DivisionEquipment,
  DivisionGalleryImage, DivisionStandard, DivisionTeamMember,
} from "@/types/api";

type Loc = Record<string, string>;

export interface LabData {
  name: string;
  shortDescription: string;
  fullDescription: string;
  coverImage: string | null;
  logo: string | null;
  leaderName: string;
  leaderPosition: string;
  leaderPhoto: string | null;
  contactPhone: string;
  contactEmail: string;
  stats: DivisionStat[];
  services: Service[];
  equipment: DivisionEquipment[];
  gallery: DivisionGalleryImage[];
  standards: DivisionStandard[];
  teamMembers: DivisionTeamMember[];
}

export interface LabLink { slug: string; name: string; coverImage: string | null; index: number }

const T = {
  lab:          { uz: "Laboratoriya", ru: "Лаборатория", en: "Laboratory" },
  overview:     { uz: "Laboratoriya haqida", ru: "О лаборатории", en: "About" },
  services:     { uz: "Xizmatlar", ru: "Услуги", en: "Services" },
  equipment:    { uz: "Jihozlar", ru: "Оборудование", en: "Equipment" },
  gallery:      { uz: "Galereya", ru: "Галерея", en: "Gallery" },
  standards:    { uz: "Standartlar", ru: "Стандарты", en: "Standards" },
  team:         { uz: "Jamoa", ru: "Команда", en: "Team" },
  others:       { uz: "Boshqa laboratoriyalar", ru: "Другие лаборатории", en: "Other laboratories" },
  overviewTitle:  { uz: "Yo'nalish va vazifalar", ru: "Направление и задачи", en: "Field and tasks" },
  servicesTitle:  { uz: "Laboratoriya xizmatlari", ru: "Услуги лаборатории", en: "Laboratory services" },
  equipmentTitle: { uz: "Asosiy jihozlar", ru: "Ключевое оборудование", en: "Key equipment" },
  galleryTitle:   { uz: "Laboratoriya ichidan", ru: "Внутри лаборатории", en: "Inside the laboratory" },
  standardsTitle: { uz: "Standartlar va akkreditatsiya", ru: "Стандарты и аккредитация", en: "Standards & accreditation" },
  teamTitle:      { uz: "Jamoa", ru: "Команда", en: "Team" },
  othersTitle:    { uz: "Yana qaysi yo'nalishlarda ishlaymiz", ru: "В каких ещё направлениях мы работаем", en: "Where else we work" },
  passport:     { uz: "Laboratoriya pasporti", ru: "Паспорт лаборатории", en: "Laboratory profile" },
  number:       { uz: "Raqami", ru: "Номер", en: "Number" },
  svcCount:     { uz: "Xizmatlar", ru: "Услуги", en: "Services" },
  leader:       { uz: "Rahbar", ru: "Руководитель", en: "Head" },
  phone:        { uz: "Telefon", ru: "Телефон", en: "Phone" },
  email:        { uz: "E-pochta", ru: "Эл. почта", en: "Email" },
  cta:          { uz: "Xizmat so'rash", ru: "Запросить услугу", en: "Request a service" },
  all:          { uz: "Barcha laboratoriyalar", ru: "Все лаборатории", en: "All laboratories" },
  readMore:     { uz: "Batafsil o'qish", ru: "Читать полностью", en: "Read more" },
  readLess:     { uz: "Yig'ish", ru: "Свернуть", en: "Show less" },
  prev:         { uz: "Oldingi", ru: "Предыдущая", en: "Previous" },
  next:         { uz: "Keyingi", ru: "Следующая", en: "Next" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;
const num = (i: number) => String(i + 1).padStart(2, "0");

function onEnterOrSpace(handler: () => void) {
  return (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handler(); }
  };
}

function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }} transition={{ duration: 0.6, delay, ease: EASE }}>
      {children}
    </motion.div>
  );
}

function SectionHead({ index, label, title }: { index: number; label: string; title: string }) {
  return (
    <Reveal className="mb-10">
      <SectionLabel index={index} label={label} />
      <h2 className="type-h2" style={{ color: "var(--content)" }}>{title}</h2>
    </Reveal>
  );
}

function Stat({ s, i, run }: { s: DivisionStat; i: number; run: boolean }) {
  const v = useCountUp(s.value, run, 1500);
  const c = tone(i);
  return (
    <div className="py-1">
      <div className="type-stat" style={{ color: `rgb(${c})` }}>{v}{s.suffix}</div>
      <p className="type-caption mt-2" style={{ color: "var(--content-muted)" }}>{s.label}</p>
    </div>
  );
}

const BENTO = ["col-span-2 row-span-2", "col-span-1 row-span-1", "col-span-1 row-span-1", "col-span-2 row-span-1", "col-span-1 row-span-1", "col-span-1 row-span-1"];

/** Prev/next laboratory panel: cover photo that brightens and zooms on hover. */
function LabPanel({ link, label, locale, align }: { link: LabLink; label: string; locale: string; align: "left" | "right" }) {
  const [ok, setOk] = useState(true);
  const c = tone(link.index);
  return (
    <Link href={`/${locale}/divisions/${link.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[24px] min-h-[220px] sm:min-h-[260px]"
      style={{ background: "#050c1a", boxShadow: "var(--card-shadow)" }}>
      {link.coverImage && ok ? (
        <Image src={link.coverImage} alt="" fill sizes="(max-width:768px) 100vw, 50vw" onError={() => setOk(false)}
          className="object-cover opacity-70 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-95 group-hover:scale-105" />
      ) : (
        <FlaskConical className="absolute right-8 top-8" size={120} strokeWidth={0.6} style={{ color: `rgba(${c},0.35)` }} />
      )}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(3,8,20,0.92) 15%, rgba(3,8,20,0.15) 70%)" }} />
      <div className={`relative flex-1 flex flex-col justify-end p-6 sm:p-8 text-white ${align === "right" ? "sm:items-end sm:text-right" : ""}`}>
        <span className="inline-flex items-center gap-2 type-caption uppercase tracking-[0.18em] font-bold mb-3 [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]" style={{ color: `rgb(${c})` }}>
          {align === "left" && <ArrowLeft size={15} className="transition-transform duration-300 group-hover:-translate-x-1" />}
          {label} · {num(link.index)}
          {align === "right" && <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />}
        </span>
        <span className="type-h4 first-letter:uppercase max-w-md [text-shadow:0_1px_12px_rgba(0,0,0,0.8)]">{link.name}</span>
      </div>
    </Link>
  );
}

export function LabShowcase({ lab, locale, index, prev, next }: {
  lab: LabData; locale: string; index: number; prev: LabLink | null; next: LabLink | null;
}) {
  const c = tone(index);
  const reduce = useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.05, reduce ? 1.05 : 1.15]);

  const has = {
    services: lab.services.length > 0,
    gallery: lab.gallery.length > 0,
    equipment: lab.equipment.length > 0,
    standards: lab.standards.length > 0,
    team: lab.teamMembers.length > 0,
  };

  const nav = useMemo(() => [
    { id: "overview", label: T.overview, show: true },
    { id: "services", label: T.services, show: has.services },
    { id: "gallery", label: T.gallery, show: has.gallery },
    { id: "equipment", label: T.equipment, show: has.equipment },
    { id: "team", label: T.team, show: has.team },
  ].filter((n) => n.show), [has.services, has.gallery, has.equipment, has.team]);
  // Section numbers follow the order the sections actually appear in.
  const sectionNo = (id: string) => nav.findIndex((n) => n.id === id) + 1;

  const [active, setActive] = useState("overview");
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    nav.forEach((n) => { const el = document.getElementById(n.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [nav]);

  const statsRef = useRef<HTMLDivElement>(null);
  const [statsRun, setStatsRun] = useState(false);
  useEffect(() => {
    const el = statsRef.current; if (!el) return;
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setStatsRun(true); o.disconnect(); } });
    o.observe(el); return () => o.disconnect();
  }, []);

  const [descExpanded, setDescExpanded] = useState(false);
  const isLong = lab.fullDescription.length > 600;

  const [eqIdx, setEqIdx] = useState<number | null>(null);
  const [galIdx, setGalIdx] = useState<number | null>(null);
  const eqWithImage = useMemo(() => lab.equipment.filter((e) => e.image), [lab.equipment]);
  const eqItems: LightboxItem[] = useMemo(() => eqWithImage.map((e) => ({ src: e.image as string, title: e.name, subtitle: e.model_name })), [eqWithImage]);
  const galItems: LightboxItem[] = useMemo(() => lab.gallery.map((g) => ({ src: g.image, subtitle: g.caption })), [lab.gallery]);

  const facts: { label: string; value: React.ReactNode }[] = [
    { label: tr(T.number, locale), value: <span className="font-display font-bold" style={{ color: `rgb(${c})` }}>{num(index)}</span> },
  ];
  if (has.services) facts.push({ label: tr(T.svcCount, locale), value: lab.services.length });
  if (lab.leaderName) facts.push({ label: tr(T.leader, locale), value: <span>{lab.leaderName}{lab.leaderPosition && <span className="block type-caption" style={{ color: "var(--content-muted)" }}>{lab.leaderPosition}</span>}</span> });
  if (lab.contactPhone) facts.push({ label: tr(T.phone, locale), value: <a href={`tel:${lab.contactPhone.replace(/[\s-]/g, "")}`} className="hover:underline">{lab.contactPhone}</a> });
  if (lab.contactEmail) facts.push({ label: tr(T.email, locale), value: <a href={`mailto:${lab.contactEmail}`} className="hover:underline break-all">{lab.contactEmail}</a> });

  return (
    <div className="relative">
      {/* ── Hero: full-bleed cover with scroll parallax ── */}
      <section ref={hero} className="relative overflow-hidden flex items-end" style={{ minHeight: "min(calc(78svh - 64px), 680px)", background: "#040b19" }}>
        <motion.div className="absolute inset-0" style={{ y: imgY, scale: imgScale }}>
          {lab.coverImage ? (
            <Image src={lab.coverImage} alt={lab.name} fill priority sizes="100vw" className="object-cover" />
          ) : (
            <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse 60% 80% at 80% 10%, rgba(${c},0.35), transparent 60%), linear-gradient(150deg,#0b1830,#040b19)` }} />
          )}
        </motion.div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(4,11,25,0.97) 0%, rgba(4,11,25,0.75) 40%, rgba(4,11,25,0.25) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(4,11,25,0.75), transparent 70%)" }} />

        <div className="relative z-10 w-full max-w-site mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pb-16">
          <Link href={`/${locale}/divisions`} className="flex w-fit items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-all duration-200 hover:gap-3 mb-10 sm:mb-16">
            <ArrowLeft size={16} /> {tr(T.all, locale)}
          </Link>
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}
            className="inline-block mb-5 px-3 py-1.5 rounded-md font-display text-xs font-bold uppercase tracking-[0.16em]"
            style={{ background: `rgb(${c})`, color: "var(--on-tone)" }}>
            {tr(T.lab, locale)} · {num(index)}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            className="type-h2 text-white first-letter:uppercase max-w-4xl">
            {lab.name}
          </motion.h1>
          {lab.shortDescription && (
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
              className="type-lead mt-6 max-w-2xl line-clamp-4" style={{ color: "rgba(255,255,255,0.72)" }}>
              {lab.shortDescription}
            </motion.p>
          )}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            className="mt-9 flex flex-wrap gap-3">
            <PillLink href={`/${locale}/contact`}>{tr(T.cta, locale)}</PillLink>
            {has.services && <PillLink href="#services" variant="ghost">{tr(T.services, locale)}</PillLink>}
          </motion.div>
        </div>
      </section>

      {/* ── Section tabs (only when there is more than one section) ── */}
      {nav.length > 1 && (
        <div className="sticky top-16 z-30" style={{ background: "rgba(var(--surface-rgb),0.88)", backdropFilter: "blur(14px)", borderBottom: "1px solid var(--border)" }}>
          <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 flex gap-7 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {nav.map((n) => {
              const on = active === n.id;
              return (
                <a key={n.id} href={`#${n.id}`} className="relative py-4 text-sm font-semibold whitespace-nowrap transition-colors"
                  style={{ color: on ? "var(--content)" : "var(--content-muted)" }}>
                  {tr(n.label, locale)}
                  <span className="absolute left-0 right-0 bottom-0 h-[2px] origin-left transition-transform duration-300"
                    style={{ background: `rgb(${c})`, transform: on ? "scaleX(1)" : "scaleX(0)" }} />
                </a>
              );
            })}
          </div>
        </div>
      )}

      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
        {/* ── Overview: description + profile card ── */}
        <section id="overview" className="section scroll-mt-32">
          <SectionHead index={sectionNo("overview")} label={tr(T.overview, locale)} title={tr(T.overviewTitle, locale)} />
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <Reveal className="lg:col-span-7">
              {lab.fullDescription ? (
                <>
                  <div className="relative">
                    <p className="type-body measure whitespace-pre-line" style={{
                      color: "var(--content-secondary)",
                      ...(isLong && !descExpanded ? { display: "-webkit-box", WebkitBoxOrient: "vertical" as const, WebkitLineClamp: 10, overflow: "hidden" } : {}),
                    }}>
                      {lab.fullDescription}
                    </p>
                  </div>
                  {isLong && (
                    <button onClick={() => setDescExpanded((v) => !v)}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80" style={{ color: "var(--accent)" }}>
                      {descExpanded ? tr(T.readLess, locale) : tr(T.readMore, locale)}
                      <ChevronDown size={16} className="transition-transform duration-300" style={{ transform: descExpanded ? "rotate(180deg)" : "none" }} />
                    </button>
                  )}
                </>
              ) : (
                <p className="type-lead measure" style={{ color: "var(--content-secondary)" }}>{lab.shortDescription}</p>
              )}

              {lab.stats.length > 0 && (
                <div ref={statsRef} className="mt-12 pt-8 grid grid-cols-2 sm:grid-cols-4 gap-6" style={{ borderTop: "1px solid var(--border)" }}>
                  {lab.stats.map((s, i) => <Stat key={s.id} s={s} i={i} run={statsRun} />)}
                </div>
              )}
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-5 lg:sticky lg:top-36">
              <aside className="rounded-[24px] p-6 sm:p-8 relative overflow-hidden"
                style={{ background: "var(--surface-card)", border: `1px solid rgba(${c},0.22)`, boxShadow: "var(--card-shadow)" }}>
                <span aria-hidden className="absolute -right-10 -top-10 w-40 h-40 rounded-full" style={{ background: `radial-gradient(circle, rgba(${c},0.18), transparent 70%)` }} />
                <p className="type-caption uppercase tracking-[0.18em] font-bold mb-6" style={{ color: `rgb(${c})` }}>{tr(T.passport, locale)}</p>
                {lab.leaderPhoto && (
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden mb-6" style={{ border: `1px solid rgba(${c},0.35)` }}>
                    <Image src={lab.leaderPhoto} alt={lab.leaderName} fill className="object-cover" />
                  </div>
                )}
                <dl>
                  {facts.map((f) => (
                    <div key={f.label} className="flex items-baseline justify-between gap-6 py-3.5" style={{ borderTop: "1px solid var(--border-subtle)" }}>
                      <dt className="type-small" style={{ color: "var(--content-muted)" }}>{f.label}</dt>
                      <dd className="type-small font-semibold text-right" style={{ color: "var(--content)" }}>{f.value}</dd>
                    </div>
                  ))}
                </dl>
                <Link href={`/${locale}/contact`} className="group mt-6 flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl font-semibold text-sm text-[var(--on-accent)] transition-transform duration-200 hover:-translate-y-0.5"
                  style={{ background: "var(--warm-btn)", boxShadow: "0 8px 28px rgba(var(--warm-glow),0.32)" }}>
                  {tr(T.cta, locale)} <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:rotate-45" />
                </Link>
              </aside>
            </Reveal>
          </div>
        </section>

        {/* ── Services ── */}
        {has.services && (
          <section id="services" className="section scroll-mt-32" style={{ borderTop: "1px solid var(--border)" }}>
            <SectionHead index={sectionNo("services")} label={tr(T.services, locale)} title={tr(T.servicesTitle, locale)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {lab.services.map((s, i) => {
                const sc = tone(i + index);
                const Icon = resolveIcon(s.icon) ?? Wrench;
                return (
                  <Reveal key={s.id} delay={i * 0.06}>
                    <TiltCard className="rounded-[22px] p-6 h-full relative overflow-hidden"
                      style={{ background: `linear-gradient(180deg, rgba(${sc},0.10), transparent 55%), var(--surface-card)`, border: `1px solid rgba(${sc},0.22)`, boxShadow: "var(--card-shadow)" }}
                      intensity={5}>
                      <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl mb-5" style={{ background: `rgba(${sc},0.14)`, border: `1px solid rgba(${sc},0.3)` }}>
                        <Icon size={22} style={{ color: `rgb(${sc})` }} />
                      </span>
                      <h3 className="type-h4 first-letter:uppercase mb-3" style={{ color: "var(--content)" }}>{s.name}</h3>
                      {s.highlights && s.highlights.length > 0 ? (
                        <ul className="space-y-2.5">
                          {s.highlights.map((h, j) => (
                            <li key={j} className="flex items-start gap-2.5">
                              <span className="flex items-center justify-center rounded-md flex-shrink-0 mt-1" style={{ width: 18, height: 18, background: `rgba(${sc},0.15)` }}>
                                <Check size={11} style={{ color: `rgb(${sc})` }} strokeWidth={3} />
                              </span>
                              <span className="type-small" style={{ color: "var(--content-secondary)" }}>{h}</span>
                            </li>
                          ))}
                        </ul>
                      ) : s.short_description ? (
                        <p className="type-small" style={{ color: "var(--content-secondary)" }}>{s.short_description}</p>
                      ) : null}
                    </TiltCard>
                  </Reveal>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Gallery ── */}
        {has.gallery && (
          <section id="gallery" className="section scroll-mt-32" style={{ borderTop: "1px solid var(--border)" }}>
            <SectionHead index={sectionNo("gallery")} label={tr(T.gallery, locale)} title={tr(T.galleryTitle, locale)} />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" style={{ gridAutoFlow: "dense", gridAutoRows: "clamp(90px, 12vw, 150px)" }}>
              {lab.gallery.map((g, i) => (
                <Reveal key={g.id} delay={i * 0.04} className={BENTO[i % BENTO.length]}>
                  <div className="group relative w-full h-full rounded-2xl overflow-hidden cursor-zoom-in" onClick={() => setGalIdx(i)}
                    role="button" tabIndex={0} aria-label={g.caption || lab.name} onKeyDown={onEnterOrSpace(() => setGalIdx(i))}>
                    <Image src={g.image} alt={g.caption || lab.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/25 transition-colors duration-300">
                      <Expand size={22} className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* ── Equipment ── */}
        {has.equipment && (
          <section id="equipment" className="section scroll-mt-32" style={{ borderTop: "1px solid var(--border)" }}>
            <SectionHead index={sectionNo("equipment")} label={tr(T.equipment, locale)} title={tr(T.equipmentTitle, locale)} />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {lab.equipment.map((e, i) => {
                const ec = tone(i);
                const li = eqWithImage.indexOf(e);
                const clickable = li >= 0;
                const Icon = resolveIcon(e.icon) ?? Cog;
                return (
                  <Reveal key={e.id} delay={i * 0.04}>
                    <TiltCard className="group rounded-2xl overflow-hidden h-full" intensity={5}
                      style={{ background: "var(--surface-card)", border: `1px solid rgba(${ec},0.2)`, boxShadow: "var(--card-shadow)" }}>
                      <div className={`relative flex items-center justify-center ${clickable ? "cursor-zoom-in" : ""}`}
                        style={{ aspectRatio: "4/3", background: `linear-gradient(135deg, rgba(${ec},0.14), rgba(${ec},0.03))` }}
                        onClick={() => clickable && setEqIdx(li)} role={clickable ? "button" : undefined} tabIndex={clickable ? 0 : undefined}
                        aria-label={clickable ? e.name : undefined} onKeyDown={clickable ? onEnterOrSpace(() => setEqIdx(li)) : undefined}>
                        {e.image ? (
                          <Image src={e.image} alt={e.name} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-contain p-3 transition-transform duration-500 group-hover:scale-110" />
                        ) : (
                          <Icon size={36} strokeWidth={1.2} style={{ color: `rgb(${ec})` }} />
                        )}
                      </div>
                      <div className="p-4">
                        <p className="type-small font-semibold" style={{ color: "var(--content)" }}>{e.name}</p>
                        {e.model_name && <p className="type-caption font-display font-bold mt-1" style={{ color: `rgb(${ec})` }}>{e.model_name}</p>}
                      </div>
                    </TiltCard>
                  </Reveal>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Standards ── */}
        {has.standards && (
          <section className="section-sm" style={{ borderTop: "1px solid var(--border)" }}>
            <Reveal>
              <p className="type-caption uppercase tracking-[0.18em] font-bold mb-5" style={{ color: "var(--content-muted)" }}>{tr(T.standardsTitle, locale)}</p>
              <div className="flex flex-wrap gap-3">
                {lab.standards.map((s) => (
                  <span key={s.id} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl type-small font-semibold"
                    style={{ background: "var(--surface-card)", border: `1px solid rgba(${c},0.25)`, color: "var(--content)" }}>
                    <Award size={16} style={{ color: `rgb(${c})` }} /> {s.name}
                  </span>
                ))}
              </div>
            </Reveal>
          </section>
        )}

        {/* ── Team ── */}
        {has.team && (
          <section id="team" className="section scroll-mt-32" style={{ borderTop: "1px solid var(--border)" }}>
            <SectionHead index={sectionNo("team")} label={tr(T.team, locale)} title={tr(T.teamTitle, locale)} />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {lab.teamMembers.map((m, i) => {
                const mc = tone(i);
                return (
                  <Reveal key={m.id} delay={i * 0.05}>
                    <div className="rounded-2xl p-5 flex flex-col items-center text-center gap-2 h-full"
                      style={{ background: "var(--surface-card)", border: `1px solid rgba(${mc},0.2)`, boxShadow: "var(--card-shadow)" }}>
                      {m.photo ? (
                        <div className="relative w-20 h-20 rounded-full overflow-hidden" style={{ border: `2px solid rgba(${mc},0.4)` }}>
                          <Image src={m.photo} alt={m.name || m.position} fill className="object-cover" />
                        </div>
                      ) : (
                        <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: `rgba(${mc},0.12)`, border: `2px solid rgba(${mc},0.3)` }}>
                          <User size={26} style={{ color: `rgb(${mc})` }} />
                        </div>
                      )}
                      <p className="type-small font-semibold mt-1" style={{ color: "var(--content)" }}>{m.name || "—"}</p>
                      <p className="type-caption" style={{ color: `rgb(${mc})` }}>{m.position}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>
        )}

        {/* ── Other laboratories ── */}
        {(prev || next) && (
          <section className="section" style={{ borderTop: "1px solid var(--border)" }}>
            <Reveal className="mb-10">
              <SectionLabel index={nav.length + 1} label={tr(T.others, locale)} />
              <h2 className="type-h2" style={{ color: "var(--content)" }}>{tr(T.othersTitle, locale)}</h2>
            </Reveal>
            <div className="grid md:grid-cols-2 gap-5">
              {prev && <Reveal><LabPanel link={prev} label={tr(T.prev, locale)} locale={locale} align="left" /></Reveal>}
              {next && <Reveal delay={0.08}><LabPanel link={next} label={tr(T.next, locale)} locale={locale} align="right" /></Reveal>}
            </div>
          </section>
        )}
      </div>

      <Lightbox items={eqItems} index={eqIdx} onClose={() => setEqIdx(null)} onNavigate={setEqIdx} />
      <Lightbox items={galItems} index={galIdx} onClose={() => setGalIdx(null)} onNavigate={setGalIdx} />
    </div>
  );
}

