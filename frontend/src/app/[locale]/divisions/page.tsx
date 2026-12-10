import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { locales } from "@/i18n/request";
import { api } from "@/lib/api-client";
import { EditorialHero, type HeroStat } from "@/components/editorial/EditorialHero";
import { PillLink } from "@/components/editorial/PillLink";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { FinaleCta } from "@/components/editorial/FinaleCta";
import { LabExplorer, type LabService } from "@/components/divisions/LabExplorer";
import { LabMosaic } from "@/components/divisions/LabMosaic";

export const revalidate = 60;

type Props = { params: { locale: string } };
type Loc = Record<string, string>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

const T = {
  badge:    { uz: "Laboratoriyalar", ru: "Лаборатории", en: "Laboratories" },
  labs:     { uz: "Laboratoriya", ru: "Лабораторий", en: "Laboratories" },
  services: { uz: "Xizmat turi", ru: "Видов услуг", en: "Service lines" },
  projects: { uz: "Amalga oshirilgan loyiha", ru: "Реализованных проектов", en: "Completed projects" },
  certs:    { uz: "Akkreditatsiya va ruxsatnoma", ru: "Аккредитаций и допусков", en: "Accreditations & permits" },
  subtitle: {
    uz: "Avtomatlashtirish, elektr yuritma, xavfsizlik tizimlari, metrologiya, o'lchov vositalarini ta'mirlash va nostandart uskunalar ishlab chiqarish — bitta markazda oltita yo'nalish.",
    ru: "Автоматизация, электропривод, системы безопасности, метрология, ремонт средств измерений и производство нестандартного оборудования — шесть направлений в одном центре.",
    en: "Automation, electric drives, safety systems, metrology, instrument repair and custom equipment manufacturing — six fields under one roof.",
  },
  cta1:     { uz: "Xizmatlarimiz", ru: "Наши услуги", en: "Our services" },
  cta2:     { uz: "Bog'lanish", ru: "Связаться", en: "Contact us" },
  label:    { uz: "Yo'nalishlar", ru: "Направления", en: "Fields" },
  title:    { uz: "Har bir laboratoriya — alohida yo'nalish", ru: "Каждая лаборатория — отдельное направление", en: "Each laboratory, its own field" },
  hint:     { uz: "Laboratoriya ustiga olib boring — uning yo'nalishi va xizmatlari shu yerda ochiladi.", ru: "Наведите на лабораторию — здесь откроются её направление и услуги.", en: "Hover over a laboratory to see its field and services here." },
  empty:    { uz: "Laboratoriyalar hali qo'shilmagan", ru: "Лаборатории пока не добавлены", en: "No laboratories yet" },
} satisfies Record<string, Loc>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "divisions" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function DivisionsPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, tHero] = await Promise.all([
    getTranslations({ locale, namespace: "divisions" }),
    getTranslations({ locale, namespace: "hero" }),
  ]);
  const [divRes, svcRes, projRes, certRes] = await Promise.all([
    api.divisions.list(locale).catch(() => null),
    api.services.list(locale).catch(() => null),
    api.projects.list(locale).catch(() => null),
    api.certificates.list(locale).catch(() => null),
  ]);
  const divisions = divRes?.results ?? [];
  const services = svcRes?.results ?? [];

  // Services grouped under the laboratory that provides them.
  const byLab: Record<number, LabService[]> = {};
  for (const s of services) {
    if (s.division == null) continue;
    (byLab[s.division] ??= []).push({ id: s.id, name: s.name });
  }

  // Exact counts only — no "+" on figures that are not lower bounds.
  const stats: HeroStat[] = [];
  if (divisions.length) stats.push({ value: divisions.length, label: tr(T.labs, locale), suffix: "" });
  if (services.length) stats.push({ value: services.length, label: tr(T.services, locale), suffix: "" });
  // Project list is capped server-side, so this one is a lower bound.
  if (projRes?.count) stats.push({ value: projRes.count, label: tr(T.projects, locale), suffix: "+" });
  if (certRes?.count) stats.push({ value: certRes.count, label: tr(T.certs, locale), suffix: "" });

  return (
    <>
      <EditorialHero
        badge={tr(T.badge, locale)}
        title={t("title")}
        subtitle={tr(T.subtitle, locale)}
        compact
        stats={stats}
        scrollLabel={tHero("scroll_hint")}
        aside={divisions.length >= 3 ? <LabMosaic divisions={divisions} locale={locale} /> : undefined}
        actions={
          <>
            <PillLink href={`/${locale}/services`}>{tr(T.cta1, locale)}</PillLink>
            <PillLink href={`/${locale}/contact`} variant="ghost">{tr(T.cta2, locale)}</PillLink>
          </>
        }
      />

      <section className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 section">
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-7">
            <SectionLabel index={1} label={tr(T.label, locale)} />
            <h2 className="type-h2" style={{ color: "var(--content)" }}>{tr(T.title, locale)}</h2>
          </div>
          <p className="hidden lg:block lg:col-span-5 lg:self-end type-body" style={{ color: "var(--content-secondary)" }}>
            {tr(T.hint, locale)}
          </p>
        </div>

        {divisions.length > 0 ? (
          <LabExplorer divisions={divisions} services={byLab} locale={locale} />
        ) : (
          <p className="type-lead py-16 text-center" style={{ color: "var(--content-muted)" }}>{tr(T.empty, locale)}</p>
        )}
      </section>

      <FinaleCta locale={locale} />
    </>
  );
}
