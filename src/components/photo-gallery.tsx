"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

const riseEase = [0.22, 1, 0.36, 1] as const;
const RISE_DURATION = 0.9;
const RISE_STAGGER = 0.18;
const ROW_ASPECTS = ["aspect-[3/4]", "aspect-[4/5]"] as const;

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-display";
}

export function PhotoGallery({ language }: { language: Language }) {
  const text = copy[language];
  const script = face(language);
  const reduce = useReducedMotion() === true;
  const photos = weddingConfig.photoGalleryFrames;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const featured = photos[0];
  const rest = photos.slice(1);
  const rows: { src: string; index: number }[][] = [];
  for (let i = 0; i < rest.length; i += 2) {
    rows.push(
      rest.slice(i, i + 2).map((src, offset) => ({
        src,
        index: i + offset + 1,
      })),
    );
  }

  function step(direction: number) {
    if (photos.length === 0) return;
    setActiveIndex((current) => {
      if (current === null) return 0;
      return (current + direction + photos.length) % photos.length;
    });
  }

  useEffect(() => {
    if (activeIndex === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, photos.length]);

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    const end = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (start == null || end == null) return;
    const delta = end - start;
    if (Math.abs(delta) < 40) return;
    step(delta < 0 ? 1 : -1);
  }

  if (!weddingConfig.showPhotoGallery || photos.length === 0) return null;

  const riseHidden = reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 };
  const riseVisible = { opacity: 1, y: 0 };

  return (
    <section id="gallery" className="relative px-5 py-12">
      <motion.h2
        className={`mb-7 text-center text-xl leading-relaxed text-[#5c4a32] sm:text-2xl ${script}`}
        initial={reduce ? false : riseHidden}
        whileInView={riseVisible}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: reduce ? 0 : RISE_DURATION, ease: riseEase }}
      >
        {text.galleryTitle}
      </motion.h2>

      <div className="flex flex-col gap-3">
        {featured ? (
          <motion.button
            type="button"
            className="relative aspect-[4/5] w-full overflow-hidden rounded-sm sm:aspect-[5/4]"
            initial={reduce ? false : riseHidden}
            whileInView={riseVisible}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reduce ? 0 : RISE_DURATION, ease: riseEase }}
            onClick={() => setActiveIndex(0)}
            aria-label={text.galleryOpen}
          >
            <Image src={featured} alt="" fill className="object-cover" sizes="480px" priority />
          </motion.button>
        ) : null}

        {rows.map((row, rowIndex) => (
          <div key={`row-${rowIndex}`} className="grid grid-cols-2 gap-3">
            {row.map((item, colIndex) => (
              <motion.button
                key={item.src}
                type="button"
                className={`relative w-full overflow-hidden rounded-sm ${ROW_ASPECTS[(rowIndex + colIndex) % ROW_ASPECTS.length]}`}
                initial={reduce ? false : riseHidden}
                whileInView={riseVisible}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: reduce ? 0 : RISE_DURATION,
                  delay: reduce ? 0 : item.index * RISE_STAGGER,
                  ease: riseEase,
                }}
                onClick={() => setActiveIndex(item.index)}
                aria-label={text.galleryOpen}
              >
                <Image src={item.src} alt="" fill className="object-cover" sizes="240px" />
              </motion.button>
            ))}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {activeIndex !== null ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#3d3224]/88 px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIndex(null)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <button
              type="button"
              className="absolute right-4 top-4 rounded-full bg-[#fdfaf5]/9 p-2 text-[#5c4a32]"
              aria-label={text.galleryClose}
              onClick={() => setActiveIndex(null)}
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-[#fdfaf5]/9 p-2 text-[#5c4a32]"
              aria-label={text.galleryPrev}
              onClick={(event) => {
                event.stopPropagation();
                step(-1);
              }}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-[#fdfaf5]/9 p-2 text-[#5c4a32]"
              aria-label={text.galleryNext}
              onClick={(event) => {
                event.stopPropagation();
                step(1);
              }}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div
              className="relative aspect-[3/4] w-full max-w-sm overflow-hidden rounded-sm"
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                src={photos[activeIndex]}
                alt=""
                fill
                className="object-cover"
                sizes="400px"
                priority
              />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
