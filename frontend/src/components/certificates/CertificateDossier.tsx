"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Download, Landmark, ShieldCheck, Globe2 } from "lucide-react";
import type { Certificate } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { tone } from "@/lib/tones";
import { TiltCard } from "@/components/ui/TiltCard";
import { EASE } from "@/components/editorial/hooks";

type Loc = Record<string, string>;
const T = {
  issued:   { uz: "Berilgan sana", ru: "Дата выдачи", en: "Issued" },
  expires:  { uz: "Amal qilish muddati", ru: "Действует до", en: "Valid until" },
  open:     { uz: "Muddatsiz", ru: "Бессрочно", en: "No expiry" },
  number:   { uz: "Hujjat raqami", ru: "Номер документа", en: "Document no." },
  download: { uz: "Hujjatni yuklab olish", ru: "Скачать документ", en: "Download document" },
  intl:     { uz: "Xalqaro", ru: "Международный", en: "International" },
  natl:     { uz: "Milliy", ru: "Национальный", en: "National" },
  all:      { uz: "Barchasi", ru: "Все", en: "All" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

// Month names spelled out here: Node's ICU lacks uz-UZ ("2017 M09 29"), and
// server/browser output must match for hydration.
const MONTHS: Record<string, string[]> = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
function fmt(d: string | null, l: string) {
  if (!d) return null;
  const [y, m, day] = d.slice(0, 10).split("-").map(Number);
  const mon = (MONTHS[l] ?? MONTHS.uz)[m - 1];
  if (l === "en") return `${day} ${mon} ${y}`;
  if (l === "ru") return `${day} ${mon} ${y} г.`;
  return `${y}-yil ${day}-${mon}`;
}

/** Split "Title (No. 123)" into the title and its trailing registration number. */
function splitNumber(name: string): { title: string; no: string | null } {
  const m = name.match(/^(.*?)\s*\(([^()]*\d[^()]*)\)\s*$/);
  return m ? { title: m[1], no: m[2] } : { title: name, no: null };
}

// Rounded so server and browser trig serialise identically (no hydration mismatch).
const r3 = (n: number) => Math.round(n * 1000) / 1000;

/** Gold wax-seal style stamp drawn in SVG. */
function Seal({ c }: { c: string }) {
  return (
    <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 transition-transform duration-700 group-hover:rotate-12" aria-hidden>
      {Array.from({ length: 24 }).map((_, i) => (
        <circle key={i} cx={r3(50 + 44 * Math.cos((i / 24) * 2 * Math.PI))} cy={r3(50 + 44 * Math.sin((i / 24) * 2 * Math.PI))} r="6"
          style={{ fill: `rgba(${c},0.85)` }} />
      ))}
      <circle cx="50" cy="50" r="42" style={{ fill: `rgb(${c})` }} />
      <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" strokeDasharray="2 3" />
      <path d="M50 30 l15 6 v11 c0 10 -7 17 -15 20 c-8 -3 -15 -10 -15 -20 v-11 z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M43 49 l5 5 l9 -10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** One certificate drawn as an official document plate (or its scan, when uploaded). */
function DocumentPlate({ cert, i, locale }: { cert: Certificate; i: number; locale: string }) {
  const c = tone(i);
  const [imgOk, setImgOk] = useState(true);
  const { title, no } = splitNumber(cert.name);
  const issued = fmt(cert.issued_date, locale);
  const expires = fmt(cert.expiry_date, locale);
  const Kind = cert.is_international ? Globe2 : Landmark;

  return (
    <motion.div className="h-full" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: (i % 2) * 0.1, ease: EASE }}>
      <TiltCard intensity={4} className="group relative rounded-[22px] overflow-hidden h-full flex flex-col"
        style={{ background: "#fffdf8", boxShadow: `0 24px 60px rgba(${c},0.18), 0 6px 18px rgba(36,28,15,0.10)`, color: "#241C0F" }}>
        {cert.image && imgOk ? (
          <div className="relative aspect-[4/3]">
            <Image src={mediaUrl(cert.image)} alt={cert.name} fill sizes="(max-width:768px) 100vw, 50vw" onError={() => setImgOk(false)} className="object-contain p-4" />
          </div>
        ) : (
          <div className="relative p-3 sm:p-4 h-full flex flex-col">
            {/* guilloche-style security pattern */}
            <div aria-hidden className="absolute inset-0 opacity-60" style={{
              backgroundImage: `repeating-radial-gradient(circle at 0% 0%, transparent 0 9px, rgba(${c},0.07) 9px 10px),
                repeating-radial-gradient(circle at 100% 100%, transparent 0 9px, rgba(${c},0.07) 9px 10px)`,
            }} />
            {/* double frame */}
            <div className="relative flex-1 flex flex-col rounded-[14px] p-1.5" style={{ border: `2px solid rgba(${c},0.55)` }}>
              <div className="flex-1 rounded-[10px] px-5 sm:px-8 py-7 sm:py-9 flex flex-col min-h-[300px] sm:min-h-[340px]"
                style={{ border: `1px solid rgba(${c},0.35)`, background: "rgba(255,253,248,0.86)" }}>
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex items-center gap-2 type-caption uppercase tracking-[0.16em] font-bold" style={{ color: `rgb(${c})` }}>
                    <Kind size={15} /> {cert.is_international ? tr(T.intl, locale) : tr(T.natl, locale)}
                  </span>
                  <ShieldCheck size={22} style={{ color: `rgba(${c},0.7)` }} />
                </div>
                {cert.issuing_organization && (
                  <p className="mt-5 type-small font-semibold uppercase tracking-[0.06em] text-center" style={{ color: "#6B5D45" }}>
                    {cert.issuing_organization}
                  </p>
                )}
                <div className="my-6 h-px mx-auto w-24" style={{ background: `rgba(${c},0.5)` }} />
                <h3 className="type-h4 text-center first-letter:uppercase" style={{ color: "#241C0F" }}>{title}</h3>
                {no && (
                  <p className="mt-5 text-center">
                    <span className="type-caption block uppercase tracking-[0.16em] mb-1.5" style={{ color: "#A5977E" }}>{tr(T.number, locale)}</span>
                    <span className="inline-block font-display font-bold tracking-wide px-3 py-1 rounded-md" style={{ background: `rgba(${c},0.12)`, color: `rgb(${c})` }}>{no}</span>
                  </p>
                )}
                <div className="mt-auto pt-7 flex items-end justify-between gap-4">
                  <dl className="type-small">
                    {issued && (<><dt style={{ color: "#A5977E" }}>{tr(T.issued, locale)}</dt><dd className="font-semibold mb-2">{issued}</dd></>)}
                    <dt style={{ color: "#A5977E" }}>{tr(T.expires, locale)}</dt><dd className="font-semibold">{expires ?? tr(T.open, locale)}</dd>
                  </dl>
                  <Seal c={c} />
                </div>
              </div>
            </div>
          </div>
        )}
        {cert.document && (
          <a href={mediaUrl(cert.document)} target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 py-3.5 text-sm font-semibold transition-colors"
            style={{ borderTop: `1px solid rgba(${c},0.2)`, color: `rgb(${c})` }}>
            <Download size={16} /> {tr(T.download, locale)}
          </a>
        )}
      </TiltCard>
    </motion.div>
  );
}

/** All certificates as document plates, with an international/national filter when both exist. */
export function CertificateDossier({ certificates, locale }: { certificates: Certificate[]; locale: string }) {
  const intl = certificates.filter((c) => c.is_international).length;
  const showFilter = intl > 0 && intl < certificates.length;
  const [filter, setFilter] = useState<"all" | "intl" | "natl">("all");
  const shown = certificates.filter((c) => filter === "all" || (filter === "intl") === c.is_international);
  const chips: ["all" | "intl" | "natl", string, number][] = [
    ["all", tr(T.all, locale), certificates.length],
    ["intl", tr(T.intl, locale), intl],
    ["natl", tr(T.natl, locale), certificates.length - intl],
  ];

  return (
    <div>
      {showFilter && (
        <div className="flex flex-wrap gap-2 mb-8">
          {chips.map(([k, label, n]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} aria-pressed={filter === k}
              className="px-4 py-2 rounded-full text-sm font-semibold transition-colors"
              style={filter === k ? { background: "var(--accent)", color: "#fff" } : { border: "1px solid var(--border)", color: "var(--content-secondary)" }}>
              {label} <span className="opacity-70">{n}</span>
            </button>
          ))}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
        {shown.map((c, i) => <DocumentPlate key={c.id} cert={c} i={i} locale={locale} />)}
      </div>
    </div>
  );
}

/** Hero visual: a slowly rotating accreditation seal with circular lettering. */
export function CertSeal({ label }: { label: string }) {
  const text = `${label} · ${label} · `;
  return (
    <div className="relative mx-auto w-[min(100%,380px)] aspect-square">
      <svg viewBox="0 0 300 300" className="absolute inset-0 w-full h-full animate-[spin_40s_linear_infinite] motion-reduce:animate-none" aria-hidden>
        <defs><path id="cert-ring" d="M150,150 m-118,0 a118,118 0 1,1 236,0 a118,118 0 1,1 -236,0" /></defs>
        <circle cx="150" cy="150" r="140" fill="none" stroke="rgba(255,255,255,0.12)" />
        <circle cx="150" cy="150" r="96" fill="none" stroke="rgba(255,255,255,0.10)" strokeDasharray="2 6" />
        <text style={{ fontSize: 15, letterSpacing: "0.32em", fontWeight: 700, fill: "rgba(255,255,255,0.6)", textTransform: "uppercase" }}>
          <textPath href="#cert-ring">{text}</textPath>
        </text>
      </svg>
      <div className="absolute inset-[30%] rounded-full flex items-center justify-center"
        style={{ background: "var(--hero-accent-gradient)", boxShadow: "0 0 60px rgba(245,158,11,0.45), inset 0 2px 0 rgba(255,255,255,0.35)" }}>
        <ShieldCheck className="w-1/2 h-1/2 text-white" strokeWidth={1.4} />
      </div>
    </div>
  );
}
