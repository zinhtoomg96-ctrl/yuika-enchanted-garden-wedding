"use client";

import { ChevronDown, MapPin } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { HeroScene } from "@/components/hero-scene";
import { OpeningGate } from "@/components/opening-gate";
import { PhotoGallery } from "@/components/photo-gallery";
import { weddingConfig } from "@/config/weddingConfig";
import { WEDDING_AT, MAPS_URL, copy, type Language } from "@/lib/copy";

const riseEase = [0.22, 1, 0.36, 1] as const;
const ASSETS = weddingConfig.assets;
const COUNTDOWN_LEFTS = weddingConfig.countdownCenters;
const COUNTDOWN_TOP = weddingConfig.countdownTop;
const RISE_DURATION = 0.9;
const RISE_STAGGER = 0.25;

const GOOGLE_SHEET_WEBHOOK_URL = weddingConfig.rsvp.googleSheetWebhookUrl;
const RSVP_DEADLINE_AT = weddingConfig.event.rsvpDeadlineAt;
const RSVP_SENT_KEY = weddingConfig.rsvp.localStorageKey;

const DEADLINE_CLOSED_MESSAGE = {
  my: "မင်္ဂလာပွဲ တက်ရောက် မရောက် ဖြည့်သည့်ဖောင်သည် သတ်မှတ်ထားသည့်ရက်ကျော်သွားသည့်အတွက်ကြောင့် တက်ရောက်မည်ဆိုပါက သတို့သား၊ သတို့သမီးအားတိုက်ရိုက် အကြောင်းကြားပေးပါရန် မေတ္တာရပ်ခံအပ်ပါသည် ခင်ဗျာ/ရှင်",
  ja: "ご出欠回答の受付期限を過ぎておりますため、ご出席をご希望される場合は、新郎新婦へ直接ご連絡くださいますようお願い申し上げます。",
  en: "The deadline for submitting the RSVP form has passed. If you wish to attend the wedding, we kindly ask that you notify the bride and groom directly.",
} as const;

const THANK_YOU_MESSAGE = {
  my: "မင်္ဂလာပွဲ ဖိတ်ကြားမှုကို အချိန်ပေးပြီး အကြောင်းပြန်ပေးတဲ့အတွက် အထူးပင်ကျေးဇူးတင်ရှိပါတယ်။\nကျွန်တော်/ကျွန်မတို့ရဲ့ အမှတ်တရနေ့လေးမှာ အတူတကွ ပျော်ရွှင်စွာ ဆင်နွှဲနိုင်ဖို့ မျှော်လင့်နေပါတယ်",
  ja: "このたびはご多用の中、ご出欠のお返事をいただき誠にありがとうございます。\n大切な記念の一日を皆様と共に楽しく過ごせますことを、心より楽しみにしております。",
  en: "Thank you very much for taking the time to RSVP to our wedding invitation.\nWe look forward to celebrating this memorable day joyfully together with you.",
} as const;

const DUPLICATE_MESSAGE = {
  my: "လူကြီးမင်း၏ အမည်/ဖုန်းနံပါတ်ဖြင့် စာရင်းသွင်းပြီး ဖြစ်ပါသည်။ အထူးကျေးဇူးတင်ရှိပါသည်။",
  ja: "すでにご回答が登録されております。誠にありがとうございます。",
  en: "Your RSVP has already been recorded. Thank you very much.",
} as const;

function accompanyingCount(value: string) {
  return value
    .split(/,|၊|&|နှင့်|\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0).length;
}

function useCountdown(target: string) {
  const [parts, setParts] = useState<[number, number, number, number] | null>(null);

  useEffect(() => {
    const tick = () => {
      const distance = Math.max(0, new Date(target).getTime() - Date.now());
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);
      setParts([days, hours, minutes, seconds]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return parts;
}

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-display";
}

const riseParent = (reduce: boolean, stagger = RISE_STAGGER, delayChildren = 0.08) => ({
  hidden: {},
  visible: {
    transition: reduce
      ? { duration: 0 }
      : { staggerChildren: stagger, delayChildren },
  },
});

const riseChild = (reduce: boolean, duration = RISE_DURATION) => ({
  hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: reduce ? 0 : duration, ease: riseEase },
  },
});

const rsvpField = (reduce: boolean) => riseChild(reduce);

function LetterCard({
  language,
  title,
  letter,
  script,
  reduce,
}: {
  language: Language;
  title: string;
  letter: string;
  script: string;
  reduce: boolean;
}) {
  const isJa = language === "ja";
  const isEn = language === "en";
  const cardRef = useRef<HTMLDivElement>(null);
  const [inkInView, setInkInView] = useState(false);
  const rows = [
    { key: "title", text: title, size: "title" as const, blank: false },
    ...letter.split("\n").map((text, index) => ({
      key: `line-${index}`,
      text,
      size: "body" as const,
      blank: text.trim() === "",
    })),
  ];
  const overlayPadding = isJa ? "px-[11.5%]" : isEn ? "px-[13%]" : "px-[15%]";
  const copySizeClass = isJa
    ? "text-[3.05cqw] !leading-[1.66]"
    : isEn
      ? "text-[3.35cqw] !leading-[1.72] break-normal [overflow-wrap:normal] hyphens-none"
      : "text-[2.95cqw] leading-[1.72]";
  const reveal = reduce || inkInView;

  useEffect(() => {
    if (reduce) {
      setInkInView(true);
      return;
    }
    const node = cardRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && entry.intersectionRatio >= 0.2) {
          setInkInView(true);
          observer.disconnect();
        }
      },
      { threshold: [0.2, 0.5, 0.75, 1] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduce, language]);

  let lineIndex = 0;

  return (
    <div
      ref={cardRef}
      className="relative mx-auto my-6 aspect-[2/3] w-[92%] overflow-hidden"
    >
      <Image
        src={ASSETS.invitation}
        alt=""
        fill
        className="object-cover object-center"
        sizes="440px"
      />
      <div
        className={`absolute inset-x-0 top-[22%] bottom-[10%] z-10 flex flex-col items-center justify-start ${overlayPadding} text-center overflow-visible`}
      >
        <div className="mx-auto flex w-full min-h-0 min-w-0 flex-col items-center justify-start overflow-visible text-center">
          <h2 className="sr-only">{title}</h2>
          <p className="sr-only whitespace-pre-line">{letter}</p>
          <div className={`floral-copy w-full text-center text-[#5c4a32] ${copySizeClass} ${script}`}>
            {rows.map((row) => {
              if (row.blank) {
                return <span key={row.key} className="block h-[0.42em]" />;
              }
              const staggerDelay = lineIndex * RISE_STAGGER;
              lineIndex += 1;
              const isCoupleLine =
                (isJa && row.text.trim() === weddingConfig.couple.display.ja) ||
                (isEn && row.text.trim() === weddingConfig.couple.display.en);
              const rowClass =
                row.size === "title"
                  ? isEn
                    ? "mb-[2cqw] overflow-visible pt-[0.35em] text-[4.6cqw] font-bold tracking-[0.04em] text-[#8a6a2f] !leading-[1.45]"
                    : "mb-[2cqw] overflow-visible pt-[0.35em] text-[4.25cqw] font-bold tracking-[0.04em] text-[#8a6a2f] !leading-[1.55]"
                  : isCoupleLine
                    ? isEn
                      ? "mt-[1.2cqw] whitespace-nowrap text-[3.85cqw] font-semibold !leading-[1.5]"
                      : "whitespace-nowrap text-[3.05cqw] font-semibold !leading-[1.66]"
                    : isJa
                      ? "text-[3.05cqw] !leading-[1.66]"
                      : isEn
                        ? "text-[3.35cqw] !leading-[1.72] break-normal [overflow-wrap:normal] hyphens-none"
                        : "text-[2.95cqw] !leading-[1.72]";

              return (
                <span key={row.key} className="block w-full min-w-0 overflow-hidden">
                  <motion.span
                    className={`block w-full min-w-0 ${rowClass} ${
                      isJa || isEn
                        ? isCoupleLine
                          ? "whitespace-nowrap"
                          : "whitespace-normal break-normal [overflow-wrap:normal] hyphens-none"
                        : "whitespace-pre-line"
                    }`}
                    initial={false}
                    animate={
                      reveal
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 24 }
                    }
                    transition={{
                      duration: reduce ? 0 : RISE_DURATION,
                      ease: riseEase,
                      delay: reduce || !reveal ? 0 : staggerDelay,
                    }}
                  >
                    {row.text}
                  </motion.span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function venueRise(reduce: boolean, delay: number) {
  return {
    initial: reduce ? (false as const) : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 as const },
    transition: {
      duration: reduce ? 0 : RISE_DURATION,
      ease: riseEase,
      delay: reduce ? 0 : delay,
    },
  };
}

const UNIT_GLOSS = ["DAYS", "HOURS", "MINUTES", "SECONDS"] as const;

export function InvitationScroll({
  language,
  phase,
  onUnlock,
  onOpen,
}: {
  language: Language;
  phase: "locked" | "revealing" | "open";
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const text = copy[language];
  const script = face(language);
  const parts = useCountdown(WEDDING_AT);
  const reduce = useReducedMotion() === true;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [deadlineClosed, setDeadlineClosed] = useState(false);
  const [sending, setSending] = useState(false);
  const [company, setCompany] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childDetails, setChildDetails] = useState("");
  const [heroEmerging, setHeroEmerging] = useState(false);
  const guestTotal = 1 + accompanyingCount(company);
  const labelClass = `field-label text-xs font-medium leading-relaxed text-[#5c4a32] ${script}`;
  const inputClass =
    "field frost-glass text-xs leading-relaxed text-[#5c4a32] sm:text-sm placeholder:text-xs placeholder:text-[#5c4a32]/55";
  const choiceClass = `choice frost-glass-choice !px-3 !py-2.5 !text-[12px] leading-normal font-normal text-[#5c4a32] ${script}`;
  const showClosedNotice = deadlineClosed && !isSubmitted && !isDuplicate;
  const noticeClass = `mt-8 whitespace-pre-line rounded-xl border border-[#c5a059]/60 bg-[#fdfaf5]/80 p-6 text-center leading-relaxed text-[#5c4a32] shadow-sm backdrop-blur-sm ${script}`;
  const frostPill =
    "rounded-2xl border border-[#c5a059]/60 bg-[#fdfaf5]/80 shadow-sm backdrop-blur-sm";

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(RSVP_SENT_KEY);
      if (stored === "duplicate") setIsDuplicate(true);
      else if (stored === "success" || stored === "1") setIsSubmitted(true);
    } catch {
      // Private browsing can block storage.
    }
    setDeadlineClosed(Date.now() > new Date(RSVP_DEADLINE_AT).getTime());
  }, []);

  useEffect(() => {
    if (phase === "locked") setHeroEmerging(false);
  }, [phase]);

  async function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const side = String(data.get("side") ?? "");
    const attendance = String(data.get("attendance") ?? "");
    const accompanyingGuests = company.trim();
    const totalGuests = guestTotal;
    const hasChildrenValue = hasChildren ? "yes" : "no";
    const childDetailsValue = hasChildren ? childDetails.trim() : "";
    const dietary = String(data.get("diet") ?? "").trim();

    setSending(true);

    try {
      const response = await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name,
          phone,
          email,
          side,
          attendance,
          accompanyingGuests,
          totalGuests,
          hasChildren: hasChildrenValue,
          childDetails: childDetailsValue,
          dietary,
        }),
      });
      const result = (await response.json()) as { status?: string };
      if (result.status === "duplicate") {
        try {
          window.localStorage.setItem(RSVP_SENT_KEY, "duplicate");
        } catch {
          // Private browsing can block storage.
        }
        setIsDuplicate(true);
      } else if (result.status === "success") {
        try {
          window.localStorage.setItem(RSVP_SENT_KEY, "success");
        } catch {
          // Private browsing can block storage.
        }
        setIsSubmitted(true);
      }
    } catch {
      // Leave the form open when the sheet cannot be read.
    } finally {
      setSending(false);
    }
  }

  return (
    <article className="story-canvas @container relative z-10 mx-auto w-full max-w-[480px] overflow-x-clip bg-[#fdfaf5] text-[#5c4a32] shadow-[0_0_40px_rgba(92,74,50,0.08)]">
      {/* a) Hero — couple materializes slowly out of the open curtain center */}
      <section
        className="relative h-[100dvh] min-h-[100dvh] w-full overflow-hidden bg-[#fdfaf5]"
        aria-label={text.couple}
      >
        <OpeningGate
          phase={phase}
          onUnlock={onUnlock}
          onOpen={onOpen}
          onHeroEmerge={() => setHeroEmerging(true)}
        />
        <HeroScene phase={phase} emerging={heroEmerging} />
        {phase === "open" ? (
          <>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[35] h-[8%] bg-gradient-to-b from-transparent to-[#fdfaf5]/90"
              aria-hidden
            />
            <div className="absolute inset-x-0 bottom-[5%] z-40 flex justify-center px-6 text-center">
              <button
                type="button"
                className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#c5a059]/60 bg-[#fdfaf5]/88 px-4 py-2 text-xs leading-relaxed text-[#5c4a32] shadow-[0_8px_22px_rgba(92,74,50,0.1)] ${language === "en" ? "font-cinzel tracking-[0.18em] uppercase" : script}`}
                onClick={() =>
                  document.getElementById("invitation")?.scrollIntoView({ behavior: "smooth" })
                }
              >
                {text.scroll}
                <ChevronDown className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </>
        ) : null}
      </section>

      <motion.div
        inert={phase !== "open"}
        initial={reduce ? false : { opacity: 0 }}
        animate={phase === "open" ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.15, ease: riseEase }}
      >
        {/* b) Invitation Letter */}
        <section id="invitation" className="relative px-1 py-4">
          <LetterCard
            key={language}
            language={language}
            title={text.formalTitle}
            letter={text.formal}
            script={script}
            reduce={reduce}
          />
        </section>

        {/* c) Schedule & Venue */}
        <section id="venue" className="relative overflow-hidden px-6 py-12">
          <div className="story-dissolve absolute inset-0" aria-hidden>
            <Image
              src={ASSETS.venue}
              alt=""
              fill
              className="object-cover object-center opacity-40"
              sizes="480px"
            />
            <div className="absolute inset-0 bg-[#fdfaf5]/55" />
          </div>

          <div className="relative z-10">
            <motion.div className="mb-5 text-center" {...venueRise(reduce, 0)}>
              <h2 className={`text-xl leading-relaxed text-[#5c4a32] sm:text-2xl ${script}`}>
                {text.venueTitle}
              </h2>
            </motion.div>

            <motion.div
              className="relative mb-6 aspect-[16/10] w-full overflow-hidden rounded-sm"
              {...venueRise(reduce, RISE_STAGGER)}
            >
              <Image
                src={ASSETS.venue}
                alt={weddingConfig.venue.name}
                fill
                className="object-cover object-center"
                sizes="440px"
              />
            </motion.div>

            <motion.p
              className={`mx-auto max-w-xs text-center text-[15px] leading-loose text-[#7a6548] ${script}`}
              {...venueRise(reduce, RISE_STAGGER * 2)}
            >
              {text.dateLine}
            </motion.p>
            <motion.p
              className={`mx-auto max-w-xs text-center text-[15px] leading-loose text-[#7a6548] ${script}`}
              {...venueRise(reduce, RISE_STAGGER * 3)}
            >
              {text.schedule}
            </motion.p>
            <motion.div
              className="mx-auto mt-5 h-px w-20 bg-gradient-to-r from-transparent via-[#c5a059]/80 to-transparent"
              aria-hidden
              {...venueRise(reduce, RISE_STAGGER * 4)}
            />

            <ol className="timeline mx-auto mt-7 max-w-sm">
              {text.beats.map((beat, beatIndex) => {
                const base = RISE_STAGGER * (5 + beatIndex * 3);
                return (
                  <li key={`${beat.time}-${beat.title}`} className="space-y-0.5">
                    <motion.p
                      className={`text-xs leading-relaxed text-[#9a8560] ${language === "en" ? "font-cinzel tracking-[0.16em] uppercase" : script}`}
                      {...venueRise(reduce, base)}
                    >
                      {beat.time}
                    </motion.p>
                    <motion.p
                      className={`text-[15px] leading-loose text-[#5c4a32] ${script}`}
                      {...venueRise(reduce, base + RISE_STAGGER)}
                    >
                      {beat.title}
                    </motion.p>
                    <motion.p
                      className={`text-[15px] leading-loose text-[#7a6548] ${script}`}
                      {...venueRise(reduce, base + RISE_STAGGER * 2)}
                    >
                      {beat.detail}
                    </motion.p>
                  </li>
                );
              })}
            </ol>

            <motion.p
              className={`mt-8 text-center text-xs leading-relaxed text-[#9a8560] ${language === "en" ? "font-cinzel tracking-[0.16em] uppercase" : script}`}
              {...venueRise(reduce, RISE_STAGGER * (5 + text.beats.length * 3))}
            >
              {text.addressLabel}
            </motion.p>
            <motion.p
              className={`mt-1.5 text-center font-medium text-[15px] leading-loose text-[#5c4a32] ${script}`}
              {...venueRise(reduce, RISE_STAGGER * (6 + text.beats.length * 3))}
            >
              {weddingConfig.venue.name}
            </motion.p>
            <motion.p
              className={`mt-1 whitespace-pre-line text-center text-[15px] leading-loose text-[#5c4a32] ${script}`}
              {...venueRise(reduce, RISE_STAGGER * (7 + text.beats.length * 3))}
            >
              {text.address}
            </motion.p>
            <motion.div
              className="mt-5 text-center"
              {...venueRise(reduce, RISE_STAGGER * (8 + text.beats.length * 3))}
            >
              <motion.a
                href={MAPS_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={`gold-shimmer inline-flex items-center gap-2 rounded-full border border-[#c5a059] bg-[#fdfaf5]/88 px-4 py-2 text-[15px] leading-loose text-[#5c4a32] ${script}`}
              >
                <MapPin className="h-4 w-4" aria-hidden />
                {text.maps}
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* d) Photo Gallery */}
        <PhotoGallery language={language} />

        {/* e) Countdown — numbers only inside the 4 gold frames */}
        <section
          id="countdown"
          className="relative w-full overflow-x-clip px-1 py-6 text-center"
          aria-label="Countdown"
        >
          <motion.div
            className="relative mx-auto my-4 aspect-[1208/832] w-[94%] overflow-hidden"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: reduce ? 0 : RISE_DURATION, ease: riseEase }}
          >
            <Image
              src={ASSETS.countdown}
              alt=""
              fill
              className="object-cover object-center"
              sizes="450px"
            />
            <motion.dl
              className="pointer-events-none absolute right-0 left-0 z-10 m-0"
              style={{
                top: COUNTDOWN_TOP,
                transform: "translateY(-50%)",
              }}
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={riseParent(reduce, RISE_STAGGER, 0.2)}
            >
              {(parts ?? [0, 0, 0, 0]).map((value, index) => (
                <div
                  key={UNIT_GLOSS[index]}
                  className="absolute leading-none"
                  style={{
                    left: COUNTDOWN_LEFTS[index],
                    top: "50%",
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <motion.dd
                    className={`countdown-figure m-0 bg-transparent text-base font-medium tracking-wide text-[#5c4a32] tabular-nums sm:text-lg ${reduce ? "" : "countdown-breathe"}`}
                    variants={{
                      hidden: reduce ? { opacity: 1 } : { opacity: 0 },
                      visible: {
                        opacity: 1,
                        transition: {
                          duration: reduce ? 0 : RISE_DURATION,
                          ease: riseEase,
                        },
                      },
                    }}
                  >
                    {parts ? String(value).padStart(2, "0") : "—"}
                  </motion.dd>
                  <dt className="sr-only">{text.units[index]}</dt>
                </div>
              ))}
            </motion.dl>
          </motion.div>
        </section>

        {/* f) Transparent Frosted RSVP */}
        <motion.section
          id="rsvp"
          className="relative overflow-hidden"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: reduce ? 0 : RISE_DURATION, ease: riseEase }}
        >
          <div className="story-dissolve absolute inset-0" aria-hidden>
            <Image
              src={ASSETS.rsvp}
              alt=""
              fill
              className="object-cover object-center"
              sizes="480px"
            />
          </div>
          <motion.div
            className="relative z-10 px-6 py-14"
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            variants={riseParent(reduce, RISE_STAGGER, 0.1)}
          >
            {isSubmitted || isDuplicate || deadlineClosed ? null : (
              <motion.div variants={rsvpField(reduce)} className="mb-4 flex justify-center">
                <span
                  className={`inline-flex max-w-full items-center justify-center gap-2 ${frostPill} px-4 py-2 text-center text-xs font-medium leading-relaxed text-[#5c4a32] sm:text-[13px] ${script}`}
                >
                  {text.rsvpDeadline}
                </span>
              </motion.div>
            )}
            <motion.div variants={rsvpField(reduce)} className="mb-2 flex justify-center">
              <h2
                className={`${frostPill} px-4 py-2 text-center text-xl leading-relaxed text-[#5c4a32] sm:text-2xl ${script}`}
              >
                {text.rsvpTitle}
              </h2>
            </motion.div>
            {isSubmitted ? (
              <motion.p variants={rsvpField(reduce)} className={noticeClass}>
                {THANK_YOU_MESSAGE[language]}
              </motion.p>
            ) : isDuplicate ? (
              <motion.p variants={rsvpField(reduce)} className={noticeClass}>
                {DUPLICATE_MESSAGE[language]}
              </motion.p>
            ) : showClosedNotice ? (
              <motion.p variants={rsvpField(reduce)} className={noticeClass}>
                {DEADLINE_CLOSED_MESSAGE[language]}
              </motion.p>
            ) : (
              <motion.form
                className="mt-8 space-y-3.5"
                onSubmit={onReply}
                variants={riseParent(reduce, RISE_STAGGER, 0)}
              >
                <motion.p
                  variants={rsvpField(reduce)}
                  className={`mx-auto max-w-[92%] ${frostPill} px-4 py-2 text-center text-[15px] leading-loose text-[#5c4a32] ${script}`}
                >
                  {text.rsvpLead}
                </motion.p>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.fullName}</span>
                  <input className={inputClass} name="name" required autoComplete="name" />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.phone}</span>
                  <input
                    className={inputClass}
                    name="phone"
                    required
                    placeholder={text.phoneHint}
                    autoComplete="tel"
                  />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.email}</span>
                  <input
                    className={inputClass}
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={text.emailHint}
                  />
                </motion.label>
                <motion.fieldset
                  variants={riseParent(reduce, RISE_STAGGER, 0)}
                  className="grid grid-cols-2 gap-2"
                >
                  <legend className="sr-only">Side</legend>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="side" value="groom" required />
                    {text.groom}
                  </motion.label>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="side" value="bride" />
                    {text.bride}
                  </motion.label>
                </motion.fieldset>
                <motion.fieldset
                  variants={riseParent(reduce, RISE_STAGGER, 0)}
                  className="grid gap-2"
                >
                  <legend className="sr-only">Attendance</legend>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="attendance" value="accept" required />
                    {text.accept}
                  </motion.label>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="attendance" value="decline" />
                    {text.decline}
                  </motion.label>
                </motion.fieldset>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.accompanying}</span>
                  <textarea
                    className={`${inputClass} min-h-16 resize-y`}
                    name="accompanying"
                    placeholder={text.accompanyingHint}
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                  />
                </motion.label>
                <motion.fieldset
                  variants={riseParent(reduce, RISE_STAGGER, 0)}
                  className="grid grid-cols-2 gap-2"
                >
                  <motion.legend
                    variants={rsvpField(reduce)}
                    className={`col-span-2 ${labelClass}`}
                  >
                    {text.children}
                  </motion.legend>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input
                      className="h-3 w-3 shrink-0"
                      type="radio"
                      name="hasChildren"
                      value="no"
                      checked={!hasChildren}
                      onChange={() => {
                        setHasChildren(false);
                        setChildDetails("");
                      }}
                    />
                    {text.childrenNo}
                  </motion.label>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input
                      className="h-3 w-3 shrink-0"
                      type="radio"
                      name="hasChildren"
                      value="yes"
                      checked={hasChildren}
                      onChange={() => setHasChildren(true)}
                    />
                    {text.childrenYes}
                  </motion.label>
                </motion.fieldset>
                <AnimatePresence initial={false}>
                  {hasChildren ? (
                    <motion.div
                      key="child-details"
                      className="overflow-hidden"
                      initial={reduce ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: reduce ? 0 : 0.35, ease: riseEase }}
                    >
                      <label className="block">
                        <span className={labelClass}>{text.childDetails}</span>
                        <input
                          className={inputClass}
                          name="childDetails"
                          required
                          placeholder={text.childDetailsHint}
                          value={childDetails}
                          autoComplete="off"
                          onChange={(event) => setChildDetails(event.target.value)}
                        />
                      </label>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.guestCount}</span>
                  <input
                    className={`${inputClass} tabular-nums`}
                    name="guests"
                    readOnly
                    value={guestTotal}
                    aria-live="polite"
                  />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.diet}</span>
                  <input className={inputClass} name="diet" placeholder={text.dietHint} />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.wishes}</span>
                  <textarea className={`${inputClass} min-h-28 resize-y`} name="wishes" />
                </motion.label>
                <motion.button
                  variants={rsvpField(reduce)}
                  type="submit"
                  disabled={sending}
                  whileHover={sending ? undefined : { scale: 1.03 }}
                  whileTap={sending ? undefined : { scale: 0.97 }}
                  className={`garden-button gold-shimmer w-full disabled:opacity-60 ${language === "my" ? "is-my" : language === "ja" ? "is-ja" : ""}`}
                >
                  {text.send}
                </motion.button>
              </motion.form>
            )}
            <motion.p
              variants={rsvpField(reduce)}
              className={`mt-6 whitespace-pre-line text-center text-[12px] leading-relaxed text-[#5c4a32] ${script}`}
            >
              {text.arrivalNote}
            </motion.p>
            <motion.p
              variants={rsvpField(reduce)}
              className="mt-14 text-center font-cinzel text-xs tracking-[0.14em] text-[#9a8560]"
            >
              Designed by {weddingConfig.brand.designer}
            </motion.p>
          </motion.div>
        </motion.section>
      </motion.div>
    </article>
  );
}
