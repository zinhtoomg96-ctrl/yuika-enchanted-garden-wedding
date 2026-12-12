"use client";

import Image from "next/image";
import { weddingConfig } from "@/config/weddingConfig";

const ASSETS = weddingConfig.assets;
const EMERGE_MS = weddingConfig.opening.heroEmergeMs;
const DISSOLVE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const HERO_MASK =
  "radial-gradient(ellipse 76% 84% at 50% 48%, black 58%, transparent 100%)";

/**
 * Hero portrait (z-20) emerges softly INSIDE the held open-curtain frame.
 * Feathered radial mask keeps silk curtains + candle pillars visible at edges.
 */
export function HeroScene({
  phase,
  emerging,
}: {
  phase: "locked" | "revealing" | "open";
  emerging: boolean;
}) {
  const revealed = emerging || phase === "open";

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      style={{
        opacity: revealed ? 1 : 0,
        transform: revealed ? "scale(1)" : "scale(0.95)",
        filter: revealed ? "blur(0px)" : "blur(8px)",
        transition: `opacity ${EMERGE_MS / 1000}s ${DISSOLVE_EASE}, transform ${EMERGE_MS / 1000}s ${DISSOLVE_EASE}, filter ${EMERGE_MS / 1000}s ${DISSOLVE_EASE}`,
        willChange: "opacity, transform, filter",
        transformOrigin: "center center",
        WebkitMaskImage: HERO_MASK,
        maskImage: HERO_MASK,
      }}
      aria-hidden={!revealed}
    >
      <Image
        src={ASSETS.hero}
        alt=""
        fill
        priority
        sizes="480px"
        className="object-cover object-center"
      />
    </div>
  );
}
