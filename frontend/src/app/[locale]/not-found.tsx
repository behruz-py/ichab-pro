import Link from "next/link";
import { getLocale } from "next-intl/server";

const COPY: Record<string, { title: string; text: string; home: string; catalog: string }> = {
  uz: {
    title: "Sahifa topilmadi",
    text: "Siz qidirgan sahifa mavjud emas yoki boshqa manzilga ko'chirilgan.",
    home: "Bosh sahifa",
    catalog: "Mahsulotlar katalogi",
  },
  ru: {
    title: "Страница не найдена",
    text: "Запрашиваемая страница не существует или была перемещена.",
    home: "Главная",
    catalog: "Каталог продукции",
  },
  en: {
    title: "Page not found",
    text: "The page you are looking for does not exist or has been moved.",
    home: "Home",
    catalog: "Product catalogue",
  },
};

export default async function NotFound() {
  const locale = await getLocale();
  const c = COPY[locale] ?? COPY.uz;
  return (
    <section className="max-w-site mx-auto px-4 sm:px-6 lg:px-8 section-lg min-h-[60vh] flex flex-col justify-center">
      <p className="type-numeral" style={{ color: "var(--accent)" }}>404</p>
      <h1 className="type-h1 mt-6" style={{ color: "var(--content)" }}>{c.title}</h1>
      <p className="type-lead mt-5 measure" style={{ color: "var(--content-secondary)" }}>{c.text}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={`/${locale}`} className="btn-glass-primary px-6 py-3 type-small font-semibold">{c.home}</Link>
        <Link href={`/${locale}/products`} className="btn-glass-secondary px-6 py-3 type-small font-semibold">{c.catalog}</Link>
      </div>
    </section>
  );
}
