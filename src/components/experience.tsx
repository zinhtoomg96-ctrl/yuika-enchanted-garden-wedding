"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { InvitationScroll } from "@/components/invitation-scroll";
import { LanguageSwitch } from "@/components/language-switch";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

type Phase = "locked" | "revealing" | "open";
const settleEase = [0.16, 1, 0.3, 1] as const;
const MUSIC_TARGET_VOLUME = 0.65;

export function Experience() {
  const [phase, setPhase] = useState<Phase>("locked");
  const [language, setLanguage] = useState<Language>("my");
  const [muted, setMuted] = useState(false);
  const reduce = useReducedMotion() === true;
  const timerRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>("locked");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const text = copy[language];

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const silence = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      mutedRef.current = false;
      setMuted(false);
      setPhase("locked");
      window.scrollTo(0, 0);
    };

    const onVisibility = () => {
      const audio = audioRef.current;
      if (document.hidden) {
        audio?.pause();
        return;
      }
      if (
        audio &&
        !mutedRef.current &&
        phaseRef.current !== "locked" &&
        audio.paused
      ) {
        void audio.play().catch(() => {});
      }
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", silence);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", silence);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = phase === "open" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    document.documentElement.lang =
      language === "my" ? "my" : language === "ja" ? "ja" : "en";
  }, [language]);

  /**
   * Called synchronously from the curtain Tap to Open onClick —
   * audio.play() must stay in this user-gesture call stack for iOS Safari.
   */
  const unlock = useCallback(() => {
    if (phaseRef.current !== "locked") return;

    const audio = audioRef.current;
    if (audio) {
      audio.loop = true;
      audio.volume = MUSIC_TARGET_VOLUME;
      audio.muted = mutedRef.current;
      // Synchronous play() inside the tap gesture — required by iOS Safari.
      void audio.play().catch(() => {});
    }

    setPhase("revealing");
    timerRef.current = window.setTimeout(
      () => setPhase("open"),
      weddingConfig.opening.failsafeMs,
    );
  }, []);

  const reveal = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase("open");
  }, []);

  function toggleMute() {
    const audio = audioRef.current;
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (!audio) return;
    audio.muted = next;
    if (next) return;
    // Manual unmute / start — also a user gesture, safe on iOS.
    audio.volume = MUSIC_TARGET_VOLUME;
    void audio.play().catch(() => {});
  }

  return (
    <div className="story-canvas min-h-screen w-full bg-[#fdfaf5]">
      <audio
        ref={audioRef}
        src={weddingConfig.assets.music}
        loop
        preload="auto"
        playsInline
        className="hidden"
      />
      <InvitationScroll
        language={language}
        phase={phase}
        onUnlock={unlock}
        onOpen={reveal}
      />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
        <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3">
          <motion.div
            className="pointer-events-none"
            initial={reduce ? false : { opacity: 0, filter: "blur(6px)" }}
            animate={
              phase === "open"
                ? { opacity: 1, filter: "blur(0px)" }
                : { opacity: 0, filter: "blur(6px)" }
            }
            transition={{ duration: reduce ? 0 : 1.2, delay: 0, ease: settleEase }}
            aria-hidden={phase !== "open"}
            inert={phase !== "open"}
          >
            <LanguageSwitch language={language} onChange={setLanguage} />
          </motion.div>
          <button
            type="button"
            className="mute-button pointer-events-auto"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? text.unmute : text.mute}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
