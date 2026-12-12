"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { weddingConfig } from "@/config/weddingConfig";

type Phase = "locked" | "revealing" | "open";

const ASSETS = weddingConfig.assets;
const HERO_EMERGE_LEAD = weddingConfig.opening.heroEmergeLead;
const HERO_EMERGE_MS = weddingConfig.opening.heroEmergeMs;
const TEXT_FADE_MS = weddingConfig.opening.textFadeMs;
const TAP_LABEL = weddingConfig.opening.tapLabel;
const GROOM_SCRIPT = weddingConfig.couple.groom.script;
const BRIDE_SCRIPT = weddingConfig.couple.bride.script;
const NAME_TOP = weddingConfig.opening.nameRowTop;
const NAME_LEFT = weddingConfig.opening.nameLeft;
const NAME_RIGHT = weddingConfig.opening.nameRight;

function silenceVideo(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.setAttribute("webkit-playsinline", "true");
  video.setAttribute("disablepictureinpicture", "true");
  video.removeAttribute("loop");
  video.controls = false;
  video.preload = "auto";
}

/**
 * Curtain video (z-10) plays once and STAYS paused on its final open frame —
 * never unmounted — as the outer sanctuary frame. Hero emerges inside (z-20).
 */
export function OpeningGate({
  phase,
  onUnlock,
  onOpen,
  onHeroEmerge,
}: {
  phase: Phase;
  language?: string;
  onUnlock: () => void;
  onOpen: () => void;
  onHeroEmerge?: () => void;
}) {
  const reduce = useReducedMotion() === true;
  const videoRef = useRef<HTMLVideoElement>(null);
  /** Strict one-shot: Tap → play() only once for the whole invitation session. */
  const hasPlayedOnceRef = useRef(false);
  const hasStartedEmergeRef = useRef(false);
  const openedRef = useRef(false);
  const emergeTimerRef = useRef<number | null>(null);
  const onHeroEmergeRef = useRef(onHeroEmerge);
  onHeroEmergeRef.current = onHeroEmerge;

  const [textOpacity, setTextOpacity] = useState(1);
  const [namesVisible, setNamesVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const video = videoRef.current;
    silenceVideo(video);

    const heroReady = new Promise<void>((resolve) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = ASSETS.hero;
      if (img.complete) resolve();
    });

    const videoReady = new Promise<void>((resolve) => {
      if (!video) {
        resolve();
        return;
      }
      const done = () => resolve();
      if (video.readyState >= 2) {
        done();
        return;
      }
      video.addEventListener("loadeddata", done, { once: true });
      video.addEventListener("canplaythrough", done, { once: true });
      try {
        video.load();
      } catch {
        done();
      }
      window.setTimeout(done, 5000);
    });

    void Promise.all([heroReady, videoReady]).then(() => {
      void cancelled;
    });

    return () => {
      cancelled = true;
      if (emergeTimerRef.current !== null) {
        window.clearTimeout(emergeTimerRef.current);
        emergeTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (phase !== "locked") return;
    if (hasPlayedOnceRef.current) return;
    const video = videoRef.current;
    if (!video) return;
    silenceVideo(video);
    video.pause();
  }, [phase]);

  function finishOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    // Pause only — never unmount or seek so the open curtain frame stays.
    const video = videoRef.current;
    if (video) {
      try {
        video.pause();
      } catch {
        // Ignore.
      }
    }
    onOpen();
  }

  function beginHeroEmerge() {
    if (hasStartedEmergeRef.current) return;
    hasStartedEmergeRef.current = true;
    onHeroEmergeRef.current?.();

    if (emergeTimerRef.current !== null) window.clearTimeout(emergeTimerRef.current);
    emergeTimerRef.current = window.setTimeout(() => {
      emergeTimerRef.current = null;
      finishOpening();
    }, HERO_EMERGE_MS + 40);
  }

  function onTimeUpdate() {
    if (!hasPlayedOnceRef.current || hasStartedEmergeRef.current) return;
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (video.currentTime >= video.duration - HERO_EMERGE_LEAD) {
      beginHeroEmerge();
    }
  }

  function onEnded() {
    const video = videoRef.current;
    if (video) {
      try {
        // Hold the final opened-curtain frame — do not seek, fade, or unmount.
        video.pause();
      } catch {
        // Ignore.
      }
    }
    if (!hasStartedEmergeRef.current) beginHeroEmerge();
  }

  function tap() {
    if (hasPlayedOnceRef.current) return;
    if (phase !== "locked") return;
    hasPlayedOnceRef.current = true;

    setTextOpacity(0);
    window.setTimeout(() => setNamesVisible(false), TEXT_FADE_MS + 40);
    onUnlock();

    if (reduce) {
      setNamesVisible(false);
      onHeroEmergeRef.current?.();
      finishOpening();
      return;
    }

    const video = videoRef.current;
    if (!video) {
      beginHeroEmerge();
      return;
    }

    silenceVideo(video);
    void video.play().catch(() => {
      beginHeroEmerge();
    });
  }

  const locked = phase === "locked" && !hasPlayedOnceRef.current;

  return (
    <div
      className={`absolute inset-0 z-10 overflow-hidden bg-[#ebe4d4] ${locked ? "pointer-events-auto cursor-pointer" : "pointer-events-none"}`}
      role={locked ? "button" : undefined}
      tabIndex={locked ? 0 : undefined}
      aria-label={locked ? TAP_LABEL : undefined}
      onClick={locked ? tap : undefined}
      onKeyDown={
        locked
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                tap();
              }
            }
          : undefined
      }
    >
      {/* Permanent outer frame — min-w-full + h-full crops top/bottom, never the side curtains. */}
      <video
        ref={videoRef}
        src={ASSETS.curtainOpen}
        muted
        playsInline
        preload="auto"
        controls={false}
        loop={false}
        disablePictureInPicture
        className="frost-video pointer-events-none absolute top-1/2 left-1/2 z-[1] h-full min-w-full -translate-x-1/2 -translate-y-1/2 opacity-100"
        style={{ width: "auto", pointerEvents: "none" }}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        aria-hidden
      />

      {namesVisible ? (
        <div
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            opacity: textOpacity,
            transition: `opacity ${TEXT_FADE_MS / 1000}s ease-out`,
          }}
          aria-hidden
        >
          <span
            className="opening-script-name absolute font-script text-4xl leading-none sm:text-5xl"
            style={{
              top: NAME_TOP,
              left: NAME_LEFT,
              transform: "translate(-50%, -50%)",
            }}
          >
            {GROOM_SCRIPT}
          </span>
          <span
            className="opening-script-name absolute font-script text-4xl leading-none sm:text-5xl"
            style={{
              top: NAME_TOP,
              left: NAME_RIGHT,
              transform: "translate(-50%, -50%)",
            }}
          >
            {BRIDE_SCRIPT}
          </span>
        </div>
      ) : null}
    </div>
  );
}
