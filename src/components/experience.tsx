"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { InvitationScroll } from "@/components/invitation-scroll";
import { LanguageSwitch } from "@/components/language-switch";
import { weddingConfig } from "@/config/weddingConfig";
import type { Language } from "@/lib/copy";

type Phase = "locked" | "revealing" | "open";
const settleEase = [0.16, 1, 0.3, 1] as const;

export function Experience() {
  const [phase, setPhase] = useState<Phase>("locked");
  const [language, setLanguage] = useState<Language>("my");
  const reduce = useReducedMotion() === true;
  const timerRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>("locked");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const silence = () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setPhase("locked");
      window.scrollTo(0, 0);
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    window.addEventListener("pagehide", silence);
    window.addEventListener("pageshow", onPageShow);
    return () => {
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

  const unlock = useCallback(() => {
    if (phaseRef.current !== "locked") return;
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

  return (
    <div className="story-canvas min-h-screen w-full bg-[#fdfaf5]">
      <InvitationScroll
        language={language}
        phase={phase}
        onUnlock={unlock}
        onOpen={reveal}
      />
      <motion.div
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] bg-transparent shadow-none backdrop-blur-none"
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
        <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3">
          <LanguageSwitch language={language} onChange={setLanguage} />
        </div>
      </motion.div>
    </div>
  );
}
