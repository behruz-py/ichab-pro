import { ArrowUpRight, Clock, MapPin, Navigation } from "lucide-react";

type Loc = Record<string, string>;
const T = {
  label:  { uz: "Manzil", ru: "Адрес", en: "Location" },
  title:  { uz: "Bizni qanday topish mumkin", ru: "Как нас найти", en: "How to find us" },
  route:  { uz: "Yo'nalish olish", ru: "Построить маршрут", en: "Get directions" },
  open:   { uz: "Google Maps'da ochish", ru: "Открыть в Google Maps", en: "Open in Google Maps" },
  hours:  { uz: "Ish vaqti", ru: "Часы работы", en: "Working hours" },
} satisfies Record<string, Loc>;
const tr = (o: Loc, l: string) => o[l] ?? o.uz;

// Pin of the department's office (from the address's Google Maps link).
const LAT = 40.097524;
const LNG = 65.350134;

/**
 * Embedded map of the office with an address card and directions link.
 * The map is loaded lazily and darkened via CSS filter in the dark theme
 * (see .contact-map in globals.css).
 */
export function LocationMap({ locale, address, hours }: { locale: string; address: string; hours: string }) {
  const embed = `https://maps.google.com/maps?q=${LAT},${LNG}&z=16&hl=${locale}&output=embed`;
  const route = `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`;
  const open = `https://www.google.com/maps/search/?api=1&query=${LAT},${LNG}`;

  return (
    <section className="mt-20 sm:mt-28">
      <div className="flex items-center gap-4 mb-8">
        <span className="font-display text-sm font-bold" style={{ color: "var(--accent)" }}>
          <MapPin size={16} className="inline -mt-0.5" />
        </span>
        <span className="h-px w-12" style={{ background: "var(--accent)" }} />
        <span className="text-xs font-bold uppercase tracking-[0.24em]" style={{ color: "var(--content-muted)" }}>{tr(T.label, locale)}</span>
      </div>
      <h2 className="type-h2 mb-10" style={{ color: "var(--content)" }}>{tr(T.title, locale)}</h2>

      <div className="relative rounded-[28px] overflow-hidden" style={{ border: "1px solid var(--border)", boxShadow: "var(--card-shadow)" }}>
        <iframe
          title={tr(T.title, locale)}
          src={embed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="contact-map block w-full h-[360px] sm:h-[440px] border-0"
        />

        {/* address card over the map (below it on phones) */}
        <div className="sm:absolute sm:left-6 sm:bottom-6 sm:max-w-sm p-6 sm:rounded-[20px]"
          style={{ background: "var(--panel-bg)", border: "1px solid var(--border)", backdropFilter: "blur(14px)", boxShadow: "var(--card-shadow)" }}>
          <p className="flex items-start gap-3 type-small" style={{ color: "var(--content)" }}>
            <MapPin size={18} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
            <span>{address}</span>
          </p>
          {hours && (
            <p className="flex items-start gap-3 type-small mt-3" style={{ color: "var(--content-secondary)" }}>
              <Clock size={18} className="mt-0.5 shrink-0" style={{ color: "var(--accent)" }} />
              <span><span className="sr-only">{tr(T.hours, locale)}: </span>{hours}</span>
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            <a href={route} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-transform hover:-translate-y-0.5"
              style={{ background: "var(--warm-btn)", color: "var(--on-accent)" }}>
              <Navigation size={15} /> {tr(T.route, locale)}
            </a>
            <a href={open} target="_blank" rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold self-center" style={{ color: "var(--accent)" }}>
              {tr(T.open, locale)} <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:rotate-45" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
