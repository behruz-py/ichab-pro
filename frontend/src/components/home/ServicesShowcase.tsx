"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Service } from "@/types/api";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { EASE } from "@/components/editorial/hooks";

const SHOWN = 6;
const MORE: Record<string, string> = { uz: "Yana {n} ta xizmat", ru: "Ещё услуг: {n}", en: "{n} more services" };

/**
 * Services as an editorial index: number, name with its laboratory, a
 * two-line summary, and an arrow — one accent colour, no cards.
 */
export function ServicesShowcase({
  index, label, locale, services, title, subtitle, viewAll,
}: {
  index: number; label: string; locale: string; services: Service[]; title: string; subtitle: string; viewAll: string;
}) {
  const shown = services.slice(0, SHOWN);
  const rest = services.length - shown.length;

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

      <ol style={{ borderTop: "1px solid var(--border)" }}>
        {shown.map((s, i) => (
          <motion.li key={s.id}
            initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px 0px" }}
            transition={{ duration: 0.6, ease: EASE }}
            style={{ borderBottom: "1px solid var(--border)" }}>
            <Link href={`/${locale}/services`}
              className="group grid grid-cols-[auto,1fr,auto] lg:grid-cols-[3.5rem,minmax(0,5fr),minmax(0,4fr),auto] gap-x-4 lg:gap-x-10 gap-y-2 py-6 sm:py-7 items-start">
              <span className="font-display font-bold tabular-nums text-sm pt-1" style={{ color: "var(--accent)" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <h3 className="type-h3 first-letter:uppercase transition-colors duration-300 group-hover:text-[var(--accent-secondary)]"
                  style={{ color: "var(--content)" }}>
                  {s.name}
                </h3>
                {s.division_name && (
                  <p className="type-caption mt-2 first-letter:uppercase" style={{ color: "var(--content-muted)" }}>{s.division_name}</p>
                )}
              </div>
              {s.short_description ? (
                <p className="type-small line-clamp-3 col-start-2 row-start-2 lg:col-start-3 lg:row-start-1 lg:pt-1"
                  style={{ color: "var(--content-secondary)" }}>
                  {s.short_description}
                </p>
              ) : <span className="hidden lg:block" />}
              <ArrowUpRight size={22} className="col-start-3 row-start-1 lg:col-start-4 flex-shrink-0 mt-0.5 transition-transform duration-300 group-hover:rotate-45"
                style={{ color: "var(--content-muted)" }} />
            </Link>
          </motion.li>
        ))}
      </ol>

      {rest > 0 && (
        <Link href={`/${locale}/services`} className="group inline-flex items-center gap-2 mt-8 text-sm font-semibold" style={{ color: "var(--accent)" }}>
          {(MORE[locale] ?? MORE.uz).replace("{n}", String(rest))}
          <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </section>
  );
}
