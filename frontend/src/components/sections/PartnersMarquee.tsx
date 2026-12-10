"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { ArrowRight } from "lucide-react";
import type { Partner } from "@/types/api";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { LogoPlate } from "@/components/partners/PartnersShowcase";

type Loc = Record<string, string>;
const EYEBROW: Loc = { uz: "Hamkorlar", ru: "Партнёры", en: "Partners" };
const ALL: Loc = { uz: "Barcha hamkorlar", ru: "Все партнёры", en: "All partners" };

const PLATE_W = 220;   // px, matches w-[220px] below
const GAP = 16;        // px, matches gap-4

interface Props {
  index: number;
  partners: Partner[];
  title: string;
  subtitle: string;
}

/**
 * Partner logos on equal white plates drifting in one continuous row.
 * Every logo stays sharp and full-size (the old coverflow blurred and shrank
 * all but the centre one, so phones showed a single logo). Pauses on hover;
 * stops entirely for reduced motion.
 */
export function PartnersMarquee({ index, partners, title, subtitle }: Props) {
  const locale = useLocale();
  const t = (o: Loc) => o[locale] ?? o.uz;
  const count = partners.length;
  if (count === 0) return null;

  // One half of the track must be wider than the widest screen, or the loop shows a gap.
  const reps = Math.max(1, Math.ceil(2200 / (count * (PLATE_W + GAP))));
  const half = Array.from({ length: reps }, () => partners).flat();
  const seconds = Math.round(half.length * 3.2);

  return (
    <section className="section">
      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-8 mb-12">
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
      </div>

      <div className="relative overflow-hidden py-2"
        style={{
          maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
        }}>
        <ul className="marquee-track flex w-max gap-4 motion-reduce:animate-none" style={{ animationDuration: `${seconds}s` }}>
          {[...half, ...half].map((p, i) => (
            <li key={i} aria-hidden={i >= half.length || undefined} className="shrink-0">
              <LogoPlate partner={p} fill={0.5} maxW="80%" className="w-[220px] h-[104px]" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
