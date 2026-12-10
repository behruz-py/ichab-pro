"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FlaskConical } from "lucide-react";
import type { Division } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { tone } from "@/lib/tones";

function Tile({ div, i, locale }: { div: Division; i: number; locale: string }) {
  const [ok, setOk] = useState(true);
  const c = tone(i);
  return (
    <Link href={`/${locale}/divisions/${div.slug}`} title={div.name}
      className="group relative block aspect-[3/4] rounded-2xl overflow-hidden transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:scale-[1.03]"
      style={{ background: "#0b1830", boxShadow: "0 18px 40px rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.10)" }}>
      {div.cover_image && ok ? (
        <Image src={mediaUrl(div.cover_image)} alt="" fill sizes="180px" onError={() => setOk(false)}
          className="object-cover opacity-70 saturate-[0.8] transition-all duration-700 group-hover:opacity-100 group-hover:saturate-100 group-hover:scale-110" />
      ) : (
        <FlaskConical className="absolute inset-0 m-auto" size={40} strokeWidth={1} style={{ color: `rgb(${c})` }} />
      )}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(3,8,20,0.85), transparent 55%)" }} />
      <span className="absolute left-3 bottom-3 font-display font-bold text-2xl tabular-nums leading-none" style={{ color: `rgb(${c})` }}>
        {String(i + 1).padStart(2, "0")}
      </span>
      {/* Full official name, revealed on hover/focus (no abbreviations) */}
      <span className="absolute inset-0 flex items-end p-3 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
        style={{ background: "linear-gradient(to top, rgba(3,8,20,0.96) 0%, rgba(3,8,20,0.88) 60%, rgba(3,8,20,0.55) 100%)" }}>
        <span className="block text-[13px] leading-snug font-semibold text-white first-letter:uppercase">
          <span className="block font-display font-bold text-lg mb-1.5" style={{ color: `rgb(${c})` }}>{String(i + 1).padStart(2, "0")}</span>
          {div.name}
        </span>
      </span>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" style={{ background: `rgb(${c})` }} />
    </Link>
  );
}

/**
 * Hero visual for the laboratories page: the labs' cover photos as a
 * staggered 3-column mosaic that drifts slowly (off for reduced motion).
 * Each tile is numbered and links to its laboratory.
 */
export function LabMosaic({ divisions, locale }: { divisions: Division[]; locale: string }) {
  const shown = divisions.slice(0, 6);
  const cols = [0, 1, 2].map((c) => shown.filter((_, i) => i % 3 === c).map((d) => ({ d, i: shown.indexOf(d) })));
  const drift = ["animate-[mosaic-drift_9s_ease-in-out_infinite]", "animate-[mosaic-drift_11s_ease-in-out_infinite_reverse]", "animate-[mosaic-drift_10s_ease-in-out_infinite]"];
  return (
    <div className="grid grid-cols-3 gap-3 xl:gap-4">
      {cols.map((col, c) => (
        <div key={c} className={`flex flex-col gap-3 xl:gap-4 ${c === 1 ? "mt-14" : ""} ${drift[c]} motion-reduce:animate-none`}>
          {col.map(({ d, i }) => <Tile key={d.id} div={d} i={i} locale={locale} />)}
        </div>
      ))}
    </div>
  );
}
