import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { locales } from "@/i18n/request";
import { api } from "@/lib/api-client";
import { EditorialHero, type HeroStat } from "@/components/editorial/EditorialHero";
import { PillLink } from "@/components/editorial/PillLink";
import { FinaleCta } from "@/components/editorial/FinaleCta";
import { ServiceChapters, ServiceIndex } from "@/components/services/ServiceChapters";

export const revalidate = 60;

type Props = { params: { locale: string } };
type Loc = Record<string, string>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

const T = {
  badge:    { uz: "Xizmatlar", ru: "Услуги", en: "Services" },
  services: { uz: "Xizmat turi", ru: "Видов услуг", en: "Service lines" },
  labs:     { uz: "Bajaruvchi laboratoriya", ru: "Лабораторий-исполнителей", en: "Providing laboratories" },
  items:    { uz: "Ish va asbob turi", ru: "Видов работ и приборов", en: "Work and instrument types" },
  cta1:     { uz: "So'rov yuborish", ru: "Отправить запрос", en: "Send a request" },
  cta2:     { uz: "Laboratoriyalar", ru: "Лаборатории", en: "Laboratories" },
  empty:    { uz: "Xizmatlar hali qo'shilmagan", ru: "Услуги пока не добавлены", en: "No services yet" },
} satisfies Record<string, Loc>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "services" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function ServicesPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, tHero] = await Promise.all([
    getTranslations({ locale, namespace: "services" }),
    getTranslations({ locale, namespace: "hero" }),
  ]);
  const [svcRes, divRes] = await Promise.all([
    api.services.list(locale).catch(() => null),
    api.divisions.list(locale).catch(() => null),
  ]);
  const services = svcRes?.results ?? [];
  const divisionSlugs: Record<number, string> = Object.fromEntries((divRes?.results ?? []).map((d) => [d.id, d.slug]));

  // Real counts only.
  const labCount = new Set(services.map((s) => s.division).filter((d) => d != null)).size;
  const itemCount = services.reduce((n, s) => n + (s.highlights?.length ?? 0), 0);
  const stats: HeroStat[] = [];
  if (services.length) stats.push({ value: services.length, label: tr(T.services, locale), suffix: "" });
  if (labCount) stats.push({ value: labCount, label: tr(T.labs, locale), suffix: "" });
  if (itemCount) stats.push({ value: itemCount, label: tr(T.items, locale), suffix: "" });

  return (
    <>
      <EditorialHero
        badge={tr(T.badge, locale)}
        title={t("title")}
        subtitle={t("subtitle")}
        stats={stats}
        scrollLabel={tHero("scroll_hint")}
        compact
        aside={services.length > 1 ? <ServiceIndex services={services} /> : undefined}
        actions={
          <>
            <PillLink href={`/${locale}/contact`}>{tr(T.cta1, locale)}</PillLink>
            <PillLink href={`/${locale}/divisions`} variant="ghost">{tr(T.cta2, locale)}</PillLink>
          </>
        }
      />

      <div className="max-w-site mx-auto px-4 sm:px-6 lg:px-8">
        {services.length > 0 ? (
          <ServiceChapters services={services} locale={locale} divisionSlugs={divisionSlugs} />
        ) : (
          <p className="type-lead section text-center" style={{ color: "var(--content-muted)" }}>{tr(T.empty, locale)}</p>
        )}
      </div>

      <FinaleCta locale={locale} />
    </>
  );
}
