"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FlaskConical } from "lucide-react";
import type { Division } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { EASE } from "@/components/editorial/hooks";
import { SectionLabel } from "@/components/editorial/SectionLabel";

interface Props {
  index: number;
  divisions: Division[];
  locale: string;
  title: string;
  subtitle: string;
  viewAll: string;
}

const EYEBROW: Record<string, string> = { uz: "Laboratoriyalar", ru: "Лаборатории", en: "Laboratories" };

function Thumb({ div }: { div: Division }) {
  const [ok, setOk] = useState(true);
  return (
    <div className="relative w-12 h-12 sm:w-20 sm:h-20 rounded-lg sm:rounded-xl overflow-hidden flex-shrink-0"
      style={{ background: "rgba(var(--accent-rgb),0.10)" }}>
      {div.cover_image && ok ? (
        <Image src={mediaUrl(div.cover_image)} alt="" fill sizes="80px" onError={() => setOk(false)}
          className="object-cover grayscale-[35%] transition-[filter,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:grayscale-0 group-hover:scale-110" />
      ) : (
        <FlaskConical className="absolute inset-0 m-auto" size={28} strokeWidth={1.5} style={{ color: "var(--accent)" }} />
      )}
    </div>
  );
}

/**
 * Laboratories as an editorial index: two columns of hairline-separated rows,
 * each with its number, photo and full official name (names run 50–110
 * characters, so rows wrap them rather than truncate).
 */
export function DivisionsPreview({ index, divisions, locale, title, subtitle, viewAll }: Props) {
  const shown = divisions.slice(0, 6);
  if (!shown.length) return null;

  return (
    <section className="relative max-w-site mx-auto px-4 sm:px-6 lg:px-8 section">
      <div className="grid lg:grid-cols-12 gap-8 mb-12">
        <div className="lg:col-span-7">
          <SectionLabel index={index} label={EYEBROW[locale] ?? EYEBROW.uz} />
          <h2 className="type-h2" style={{ color: "var(--content)" }}>{title}</h2>
        </div>
        <div className="lg:col-span-5 lg:self-end">
          <p className="type-body" style={{ color: "var(--content-secondary)" }}>{subtitle}</p>
          <Link href={`/${locale}/divisions`} className="group inline-flex items-center gap-2 mt-5 text-sm font-semibold" style={{ color: "var(--accent)" }}>
            {viewAll} <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      <ol className="grid md:grid-cols-2 md:gap-x-12" style={{ borderTop: "1px solid var(--border)" }}>
        {shown.map((div, i) => (
          <motion.li key={div.id}
            initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px 0px" }}
            transition={{ duration: 0.6, delay: (i % 2) * 0.08, ease: EASE }}
            style={{ borderBottom: "1px solid var(--border)" }}>
            <Link href={`/${locale}/divisions/${div.slug}`}
              className="group grid grid-cols-[auto,auto,1fr,auto] items-center gap-3 sm:gap-5 py-5 sm:py-6">
              <span className="font-display font-bold tabular-nums w-6 sm:w-7 text-sm" style={{ color: "var(--accent)" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <Thumb div={div} />
              <h3 className="type-h4 first-letter:uppercase transition-colors duration-300 group-hover:text-[var(--accent-secondary)]"
                style={{ color: "var(--content)" }}>
                {div.name}
              </h3>
              <ArrowUpRight size={20} className="flex-shrink-0 transition-transform duration-300 group-hover:rotate-45"
                style={{ color: "var(--content-muted)" }} />
            </Link>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
