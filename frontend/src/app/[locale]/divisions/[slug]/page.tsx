import { setRequestLocale } from "next-intl/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locales } from "@/i18n/request";
import { api } from "@/lib/api-client";
import { mediaUrl } from "@/lib/utils";
import { LabShowcase, type LabLink } from "./_LabShowcase";

export const revalidate = 60;

type Props = { params: { locale: string; slug: string } };

export async function generateStaticParams() {
  const results: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    const res = await api.divisions.list(locale).catch(() => null);
    if (res?.results) res.results.forEach((d) => results.push({ locale, slug: d.slug }));
  }
  return results;
}

export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const div = await api.divisions.detail(slug, locale).catch(() => null);
  if (!div) return {};
  return { title: div.name, description: div.short_description };
}

export default async function DivisionDetailPage({ params: { locale, slug } }: Props) {
  setRequestLocale(locale);

  const [div, listRes, svcRes] = await Promise.all([
    api.divisions.detail(slug, locale).catch(() => null),
    api.divisions.list(locale).catch(() => null),
    api.services.list(locale).catch(() => null),
  ]);

  if (!div) notFound();

  // Position in the official order drives the lab number and its tone;
  // neighbours wrap around so every lab links to two others.
  const list = listRes?.results ?? [];
  const index = Math.max(0, list.findIndex((d) => d.slug === slug));
  const link = (i: number): LabLink | null => {
    if (list.length < 2) return null;
    const d = list[(i + list.length) % list.length];
    return { slug: d.slug, name: d.name, coverImage: d.cover_image ? mediaUrl(d.cover_image) : null, index: (i + list.length) % list.length };
  };

  // The detail endpoint returns an empty `services` list; services point at
  // their laboratory, so collect them from the services list instead.
  const services = (div.services?.length ? div.services : (svcRes?.results ?? []).filter((s) => s.division === div.id))
    .map((s) => ({ ...s, cover_image: s.cover_image ? mediaUrl(s.cover_image) : null }));

  return (
    <LabShowcase
      lab={{
        name: div.name,
        shortDescription: div.short_description ?? "",
        fullDescription: div.full_description ?? "",
        coverImage: div.cover_image ? mediaUrl(div.cover_image) : null,
        logo: div.logo ? mediaUrl(div.logo) : null,
        leaderName: div.leader_name ?? "",
        leaderPosition: div.leader_position ?? "",
        leaderPhoto: div.leader_photo ? mediaUrl(div.leader_photo) : null,
        contactPhone: div.contact_phone ?? "",
        contactEmail: div.contact_email ?? "",
        stats: div.stats ?? [],
        services,
        equipment: (div.equipment ?? []).map((e) => ({ ...e, image: e.image ? mediaUrl(e.image) : null })),
        gallery: (div.gallery ?? []).map((g) => ({ ...g, image: mediaUrl(g.image) })),
        standards: div.standards ?? [],
        teamMembers: (div.team_members ?? []).map((m) => ({ ...m, photo: m.photo ? mediaUrl(m.photo) : null })),
      }}
      locale={locale}
      index={index}
      prev={link(index - 1)}
      next={link(index + 1)}
    />
  );
}
