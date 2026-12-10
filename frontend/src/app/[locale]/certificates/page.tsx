import { setRequestLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { locales } from "@/i18n/request";
import { api } from "@/lib/api-client";
import { EditorialHero, type HeroStat } from "@/components/editorial/EditorialHero";
import { PillLink } from "@/components/editorial/PillLink";
import { SectionLabel } from "@/components/editorial/SectionLabel";
import { FinaleCta } from "@/components/editorial/FinaleCta";
import { CertificateDossier, CertSeal } from "@/components/certificates/CertificateDossier";

export const revalidate = 60;

type Props = { params: { locale: string } };
type Loc = Record<string, string>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

const T = {
  badge:  { uz: "Akkreditatsiya va sifat", ru: "Аккредитация и качество", en: "Accreditation & quality" },
  docs:   { uz: "Rasmiy hujjat", ru: "Официальных документа", en: "Official documents" },
  bodies: { uz: "Beruvchi davlat organi", ru: "Выдавших госоргана", en: "Issuing authorities" },
  since:  { uz: "Yillik akkreditatsiya tajribasi ({y} yildan)", ru: "Лет аккредитации (с {y} года)", en: "Years accredited (since {y})" },
  seal:   { uz: "Akkreditatsiyalangan", ru: "Аккредитовано", en: "Accredited" },
  cta1:   { uz: "Hujjat nusxasini so'rash", ru: "Запросить копию", en: "Request a copy" },
  cta2:   { uz: "Laboratoriyalar", ru: "Лаборатории", en: "Laboratories" },
  label:  { uz: "Hujjatlar", ru: "Документы", en: "Documents" },
  title:  { uz: "Faoliyatimizni tasdiqlovchi hujjatlar", ru: "Документы, подтверждающие нашу деятельность", en: "Documents that confirm our work" },
  note:   { uz: "Hujjatlarning asl nusxalari bilan tanishish yoki tasdiqlangan nusxa olish uchun biz bilan bog'laning.", ru: "Чтобы ознакомиться с оригиналами или получить заверенную копию, свяжитесь с нами.", en: "Contact us to see the originals or to obtain a certified copy." },
  empty:  { uz: "Hujjatlar hali qo'shilmagan", ru: "Документы пока не добавлены", en: "No documents yet" },
} satisfies Record<string, Loc>;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "certificates" });
  return { title: t("title"), description: t("subtitle") };
}

export default async function CertificatesPage({ params: { locale } }: Props) {
  setRequestLocale(locale);
  const [t, tHero] = await Promise.all([
    getTranslations({ locale, namespace: "certificates" }),
    getTranslations({ locale, namespace: "hero" }),
  ]);
  const res = await api.certificates.list(locale).catch(() => null);
  const certs = res?.results ?? [];

  const bodies = new Set(certs.map((c) => c.issuing_organization).filter(Boolean)).size;
  const years = certs.map((c) => c.issued_date && new Date(c.issued_date).getUTCFullYear()).filter((y): y is number => !!y);
  const stats: HeroStat[] = [];
  if (certs.length) stats.push({ value: certs.length, label: tr(T.docs, locale), suffix: "" });
  if (bodies) stats.push({ value: bodies, label: tr(T.bodies, locale), suffix: "" });
  // Counted from the earliest document; a bare year would be shown as "2 017" by the counter.
  if (years.length) {
    const first = Math.min(...years);
    stats.push({ value: new Date().getUTCFullYear() - first, label: tr(T.since, locale).replace("{y}", String(first)), suffix: "" });
  }

  return (
    <>
      <EditorialHero
        badge={tr(T.badge, locale)}
        title={t("title")}
        subtitle={t("subtitle")}
        stats={stats}
        scrollLabel={tHero("scroll_hint")}
        compact
        aside={<CertSeal label={tr(T.seal, locale)} />}
        actions={
          <>
            <PillLink href={`/${locale}/contact`}>{tr(T.cta1, locale)}</PillLink>
            <PillLink href={`/${locale}/divisions`} variant="ghost">{tr(T.cta2, locale)}</PillLink>
          </>
        }
      />

      <section className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 section">
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          <div className="lg:col-span-7">
            <SectionLabel index={1} label={tr(T.label, locale)} />
            <h2 className="type-h2" style={{ color: "var(--content)" }}>{tr(T.title, locale)}</h2>
          </div>
          <p className="lg:col-span-5 lg:self-end type-body" style={{ color: "var(--content-secondary)" }}>{tr(T.note, locale)}</p>
        </div>
        {certs.length > 0 ? (
          <CertificateDossier certificates={certs} locale={locale} />
        ) : (
          <p className="type-lead py-16 text-center" style={{ color: "var(--content-muted)" }}>{tr(T.empty, locale)}</p>
        )}
      </section>

      <FinaleCta locale={locale} />
    </>
  );
}
