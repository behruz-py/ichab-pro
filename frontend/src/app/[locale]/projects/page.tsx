import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { locales } from "@/i18n/request";
import { api } from "@/lib/api-client";
import { EditorialHero, type HeroStat } from "@/components/editorial/EditorialHero";
import { PillLink } from "@/components/editorial/PillLink";
import { FinaleCta } from "@/components/editorial/FinaleCta";
import { ProjectsTimeline } from "@/components/projects/ProjectsTimeline";
import { YearChart } from "@/components/projects/YearChart";

export const revalidate = 60;

type Props = { params: { locale: string } };
type Loc = Record<string, string>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

const T = {
  badge:    { uz: "Portfolio", ru: "Портфолио", en: "Portfolio" },
  projects: { uz: "Amalga oshirilgan loyiha", ru: "Реализованных проектов", en: "Completed projects" },
  years:    { uz: "Yillik faoliyat ({p})", ru: "Лет работы ({p})", en: "Years of work ({p})" },
  client:   { uz: "Asosiy buyurtmachi — {c}.", ru: "Основной заказчик — {c}.", en: "Main client: {c}." },
  cta1:     { uz: "Loyiha muhokamasi", ru: "Обсудить проект", en: "Discuss a project" },
  cta2:     { uz: "Xizmatlarimiz", ru: "Наши услуги", en: "Our services" },
  empty:    { uz: "Loyihalar hali qo'shilmagan", ru: "Проекты пока не добавлены", en: "No projects yet" },
} satisfies Record<string, Loc>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "projects" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ProjectsPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, tHero] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "hero" }),
  ]);
  const res = await api.projects.list(locale).catch(() => null);
  const projects = res?.results ?? [];

  // Per-year counts drive both the hero chart and the stats.
  const byYear = new Map<number, number>();
  for (const p of projects) {
    if (!p.completed_date) continue;
    const y = new Date(p.completed_date).getUTCFullYear();
    byYear.set(y, (byYear.get(y) ?? 0) + 1);
  }
  const years = [...byYear.keys()];
  const first = years.length ? Math.min(...years) : null;
  const last = years.length ? Math.max(...years) : null;

  // The client shared by most projects is named once here, not on every row.
  const clientCounts = new Map<string, number>();
  for (const p of projects) if (p.client) clientCounts.set(p.client, (clientCounts.get(p.client) ?? 0) + 1);
  const [commonClient, commonN] = [...clientCounts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  const namedClient = commonClient && commonN >= projects.length / 2 ? commonClient : null;

  const stats: HeroStat[] = [];
  if (projects.length) stats.push({ value: res?.count ?? projects.length, label: tr(T.projects, locale), suffix: "+" });
  if (first && last) stats.push({ value: last - first + 1, label: tr(T.years, locale).replace("{p}", first === last ? `${first}` : `${first}–${last}`), suffix: "" });

  const subtitle = [t("subtitle"), namedClient ? tr(T.client, locale).replace("{c}", namedClient) : ""].filter(Boolean).join(" ");

  return (
    <>
      <EditorialHero
        badge={tr(T.badge, locale)}
        title={t("title")}
        subtitle={subtitle}
        stats={stats}
        scrollLabel={tHero("scroll_hint")}
        compact
        aside={byYear.size > 1 ? <YearChart counts={[...byYear.entries()].map(([year, count]) => ({ year, count }))} locale={locale} /> : undefined}
        actions={
          <>
            <PillLink href={`/${locale}/contact`}>{tr(T.cta1, locale)}</PillLink>
            <PillLink href={`/${locale}/services`} variant="ghost">{tr(T.cta2, locale)}</PillLink>
          </>
        }
      />

      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        {projects.length > 0 ? (
          <ProjectsTimeline projects={projects} locale={locale} commonClient={namedClient} />
        ) : (
          <p className="type-lead section text-center" style={{ color: "var(--content-muted)" }}>{tr(T.empty, locale)}</p>
        )}
      </div>

      <FinaleCta locale={locale} />
    </>
  );
}
