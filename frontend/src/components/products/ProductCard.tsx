"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Availability, Product } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { AVAIL_RGB } from "./shared";
import { ProductVisual } from "./ProductVisual";

export const categoryIdOf = (p: Product) =>
  p.category == null ? null : typeof p.category === "number" ? p.category : p.category.id;

/**
 * Catalogue card: a media frame on top — the product photo, or the
 * engineering-drawing artwork when there is none — then the model, name,
 * summary and availability. The frame tilts slightly toward the pointer
 * (fine pointers only; off for reduced motion). Colour = category tone.
 */
export function ProductCard({
  product, locale, rgb, availabilityLabel, iconName,
}: {
  product: Product; locale: string; rgb: string; availabilityLabel: string; iconName?: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const img = failed ? null : product.main_image;
  const avail = (product.availability ?? "available") as Availability;
  const frame = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = frame.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
  };
  const onLeave = () => { if (frame.current) frame.current.style.transform = ""; };

  return (
    <Link href={`/${locale}/products/${product.slug}`} onPointerMove={onMove} onPointerLeave={onLeave}
      className="group relative flex h-full flex-col rounded-[24px] p-3 transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
      style={{ background: "var(--surface-card)", border: `1px solid rgba(${rgb},0.18)`, boxShadow: "var(--card-shadow)" }}>
      <div ref={frame} className="relative aspect-[4/3] rounded-[18px] overflow-hidden transition-transform duration-300 ease-out will-change-transform"
        style={{ background: `rgba(${rgb},0.05)` }}>
        {img ? (
          <>
            <div className="absolute inset-0" aria-hidden
              style={{ background: `radial-gradient(ellipse 60% 55% at 50% 50%, rgba(${rgb},0.22), transparent 72%)` }} />
            <Image src={mediaUrl(img)} alt={product.name} fill sizes="(max-width:640px) 92vw, (max-width:1024px) 46vw, 400px" onError={() => setFailed(true)}
              className="object-contain p-5 drop-shadow-[0_18px_22px_rgba(0,0,0,0.22)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]" />
          </>
        ) : (
          <ProductVisual sku={product.sku} iconName={iconName} rgb={rgb} />
        )}
      </div>

      <div className="flex flex-1 flex-col px-3 pt-5 pb-2">
        <div className="flex items-center gap-3 mb-2.5 min-w-0">
          {product.sku && (
            <span className="font-display text-xs font-bold px-2 py-0.5 rounded-md shrink-0" style={{ color: `rgb(${rgb})`, background: `rgba(${rgb},0.12)` }}>
              {product.sku}
            </span>
          )}
          {product.category_name && (
            <span className="type-caption min-w-0" style={{ color: "var(--content-muted)" }}>
              {product.category_name}
            </span>
          )}
        </div>

        <h3 className="type-h4 first-letter:uppercase mb-2 transition-colors duration-300" style={{ color: "var(--content)" }}>
          {product.name}
        </h3>
        {product.short_description && (
          <p className="type-small line-clamp-2 mb-5" style={{ color: "var(--content-secondary)" }}>{product.short_description}</p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold" style={{ color: "var(--content-secondary)" }}>
            <span className="w-2 h-2 rounded-full" style={{ background: `rgb(${AVAIL_RGB[avail]})`, boxShadow: `0 0 8px rgba(${AVAIL_RGB[avail]},0.7)` }} />
            {availabilityLabel}
          </span>
          <span className="flex items-center justify-center w-9 h-9 rounded-full transition-all duration-500 group-hover:rotate-45"
            style={{ background: `rgba(${rgb},0.14)`, color: `rgb(${rgb})` }}>
            <ArrowUpRight size={17} />
          </span>
        </div>
      </div>
    </Link>
  );
}
