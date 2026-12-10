"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import type { ProductImage } from "@/types/api";
import { mediaUrl } from "@/lib/utils";
import { ProductVisual } from "@/components/products/ProductVisual";

interface Props {
  images: ProductImage[];
  productName: string;
  locale: string;
  rgb: string;
  iconName?: string | null;
  sku?: string | null;
  categoryName?: string | null;
}

/** Product "stage": the photo floats over a coloured glow with a soft floor
 * shadow; without photos the engineering-drawing artwork takes its place. */
export function ProductGallery({ images, productName, locale, rgb, iconName, sku, categoryName }: Props) {
  const firstId = (images.find(i => i.is_main) ?? images[0])?.id ?? null;
  const [activeId, setActiveId] = useState<number | null>(firstId);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const usable = images.filter((i) => !failed.has(i.id));
  const active = usable.find(i => i.id === activeId) ?? usable[0] ?? null;

  const altOf = (img: ProductImage) => ((img[`alt_${locale}` as keyof ProductImage] as string) || img.alt_uz || productName);

  return (
    // Thumbnails sit under the stage on small screens and in a column to its
    // left on desktop; the stage height follows the viewport there so the
    // whole gallery fits on screen at laptop heights.
    <div className="flex flex-col lg:flex-row-reverse gap-3 lg:gap-4">
      <div className="relative flex-1 min-w-0 overflow-hidden rounded-[24px] sm:rounded-[28px] aspect-[4/3] md:aspect-square lg:aspect-auto lg:h-[clamp(420px,calc(100svh-210px),760px)]"
        style={{ background: `radial-gradient(ellipse 60% 55% at 50% 45%, rgba(${rgb},0.28), transparent 70%), var(--surface-card)`, border: `1px solid rgba(${rgb},0.2)` }}>
        <div className="absolute inset-0 pointer-events-none" aria-hidden style={{
          backgroundImage: "linear-gradient(rgba(var(--accent-rgb),0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(var(--accent-rgb),0.07) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "radial-gradient(ellipse 65% 60% at 50% 50%, black, transparent 80%)", WebkitMaskImage: "radial-gradient(ellipse 65% 60% at 50% 50%, black, transparent 80%)",
        }} />
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[12%] w-1/2 h-8 rounded-[50%] blur-2xl" style={{ background: `rgba(${rgb},0.45)` }} aria-hidden />

        <AnimatePresence mode="wait" initial={false}>
          {active ? (
            <motion.div key={active.id} className="absolute inset-[7%]"
              initial={{ opacity: 0, y: 16, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
              <Image src={mediaUrl(active.image)} alt={altOf(active)} fill priority sizes="(max-width:1024px) 90vw, 45vw"
                onError={() => setFailed((s) => new Set(s).add(active.id))}
                className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.28)]" />
            </motion.div>
          ) : (
            <motion.div key="placeholder" className="group absolute inset-0"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ProductVisual size="stage" sku={sku} category={categoryName} iconName={iconName} rgb={rgb} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {usable.length > 1 && (
        <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-x-visible lg:overflow-y-auto lg:max-h-[clamp(420px,calc(100svh-210px),760px)] pb-1 lg:pb-0 shrink-0">
          {usable.map(img => {
            const on = img.id === active?.id;
            return (
              <button key={img.id} type="button" onClick={() => setActiveId(img.id)} aria-label={altOf(img)} aria-pressed={on}
                className="relative shrink-0 w-16 h-16 lg:w-[72px] lg:h-[72px] rounded-xl lg:rounded-2xl overflow-hidden transition-all duration-300"
                style={{ background: "var(--surface-card)", border: on ? `2px solid rgb(${rgb})` : "1px solid var(--border)", opacity: on ? 1 : 0.6 }}>
                <Image src={mediaUrl(img.image)} alt={altOf(img)} fill className="object-contain p-1.5" sizes="72px" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
