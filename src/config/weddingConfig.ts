/**
 * Client-specific wedding invitation config for Enchanted Garden.
 * Swap these fields when reusing the template for a new couple.
 */

const ASSET_ROOT = "/enchanted-garden";

export const weddingConfig = {
  brand: {
    templateName: "Enchanted Garden",
    designer: "Yuika-jp-digital invitation",
    metadataTitle: "Ko & Chit — Enchanted Garden | YUIKA-JP",
    metadataDescription:
      "An enchanted garden wedding invitation for Ko & Chit — June 12, 2027 in Tokyo. Crafted by YUIKA-JP.",
  },

  couple: {
    groom: { en: "KO", my: "ကို", ja: "KO", formalMy: "မောင်ကို", script: "Ko" },
    bride: { en: "CHIT", my: "ချစ်", ja: "CHIT", formalMy: "မချစ်", script: "Chit" },
    display: {
      en: "KO & CHIT",
      my: "ကို & ချစ်",
      ja: "KO & CHIT",
      hero: "Ko & Chit",
    },
  },

  event: {
    weddingAt: "2027-06-12T17:30:00+09:00",
    rsvpDeadlineAt: "2027-05-29T23:59:59+09:00",
    arrivalTime: "5:30 PM",
    dateLine: {
      en: "12 JUN 2027",
      my: "၂၀၂၇ ခုနှစ်၊ ဇွန်လ ၁၂ ရက်",
      ja: "2027年6月12日",
    },
    heroDateLine: {
      en: "June 12, 2027 • Tokyo",
      my: "၂၀၂၇ ခုနှစ်၊ ဇွန်လ ၁၂ ရက် • တိုကျို",
      ja: "2027年6月12日 • 東京",
    },
    heroDate: {
      mm: { date: "၂၀၂၇ ခုနှစ်၊ ဇွန်လ ၁၂ ရက်", place: "တိုကျို" },
      ja: { date: "2027年6月12日", place: "東京" },
      en: { date: "June 12, 2027", place: "Tokyo" },
    },
    placeLine: {
      en: "Tokyo",
      my: "တိုကျို",
      ja: "東京",
    },
    rsvpDeadlineCopy: {
      en: "Kindly submit your response by May 29, 2027",
      my: "၂၀၂၇ ခုနှစ်၊ မေလ ၂၉ ရက်နေ့ နောက်ဆုံးထား၍ ဖြည့်သွင်းပေးပါရန်",
      ja: "誠に勝手ながら 2027年5月29日 までにご返信をお願いいたします",
    },
  },

  venue: {
    name: "NEEDS青山 by T&G WEDDING",
    addressJa: "〒107-0062 東京都港区南青山４丁目９−２６",
    addressEn: "Minami-Aoyama 4-9-26, Minato-ku, Tokyo 107-0062",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=NEEDS%E9%9D%92%E5%B1%B1+by+T%26G+WEDDING+%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%B8%AF%E5%8C%BA%E5%8D%97%E9%9D%92%E5%B1%B14%E4%B8%81%E7%9B%AE9-26",
  },

  families: {
    groomParents: {
      en: "U --- & Daw --- (Dala Township, Yangon)",
      my: "ရန်ကုန်တိုင်းဒေသကြီး၊ ဒလမြို့နယ်နေ\nဦး--- နှင့် ဒေါ် ---",
    },
    brideParents: {
      en: "U --- & Daw --- (Thanlyin Township, Yangon)",
      my: "ရန်ကုန်တိုင်းဒေသကြီး၊ သန်လျင်မြို့နယ်နေ\nဦး--- နှင့် ဒေါ် ---",
    },
  },

  rsvp: {
    googleSheetWebhookUrl:
      "https://script.google.com/macros/s/AKfycbxO6V9HvE70qLEHNgVs8SlESMh-hBw042Y2hrgJFUCtFTJiZ7nv5eqRl7esjnTmazjcnQ/exec",
    localStorageKey: "yuika_enchanted_garden_rsvp_v1",
  },

  assets: {
    curtainOpen: `${ASSET_ROOT}/curtain_open.mp4`,
    hero: `${ASSET_ROOT}/intro.jpg`,
    invitation: `${ASSET_ROOT}/invitation.png`,
    venue: `${ASSET_ROOT}/venue.png`,
    countdown: `${ASSET_ROOT}/time.png`,
    rsvp: `${ASSET_ROOT}/invitation.png`,
    music: `${ASSET_ROOT}/beautiful-in-white.mp3`,
  },

  /** Dead-center left % for each countdown frame (DD / HH / MM / SS). */
  countdownCenters: ["22.2%", "40.7%", "59.3%", "77.8%"] as const,

  /** Vertical midline of the blank area inside each gold arch (below icons). */
  countdownTop: "41.5%",

  showPhotoGallery: true,
  photoGalleryFrames: [
    `${ASSET_ROOT}/gallery/01.jpg`,
    `${ASSET_ROOT}/gallery/02.jpeg`,
    `${ASSET_ROOT}/gallery/03.jpeg`,
    `${ASSET_ROOT}/gallery/04.jpg`,
    `${ASSET_ROOT}/gallery/05.jpg`,
    `${ASSET_ROOT}/gallery/06.jpg`,
    `${ASSET_ROOT}/gallery/07.jpg`,
  ] as string[],

  opening: {
    /** Soft failsafe if curtain / hero emerge never finishes (ms). */
    failsafeMs: 12000,
    /** Start Hero emerge this many seconds before curtain video ends. */
    heroEmergeLead: 1.4,
    /** Soft Hero materialize inside the open curtain frame (ms). */
    heroEmergeMs: 1500,
    /** Fade Ko / Chit names out after tap (ms). */
    textFadeMs: 250,
    tapLabel: "Tap to Open",
    /** Vertical center of the artwork "&". */
    nameRowTop: "57%",
    /** Horizontal centers for Ko (left) and Chit (right) flanking "&". */
    nameLeft: "31%",
    nameRight: "69%",
  },

  palette: [
    { id: "ivory", hex: "#FDFAF5", en: "Ivory", my: "ဆင်စွယ်", ja: "アイボリー" },
    { id: "champagne", hex: "#F5EDE0", en: "Champagne", my: "ရွှေဖျော့", ja: "シャンパン" },
    { id: "gold", hex: "#C5A059", en: "Gold", my: "ရွှေ", ja: "ゴールド" },
    { id: "sage", hex: "#8A9A7B", en: "Sage", my: "စိမ်းဖျော့", ja: "セージ" },
  ] as const,
} as const;

export const FORMAL_MY = `${weddingConfig.families.groomParents.my}
တို့၏သား
${weddingConfig.couple.groom.formalMy}
နှင့်
${weddingConfig.families.brideParents.my}
တို့၏သမီး
${weddingConfig.couple.bride.formalMy}
တို့၏
မင်္ဂလာပွဲသို့ ကြွရောက်
ချီးမြှင့်ပေးပါရန်
ခင်မင်ရင်းနှီးစွာ
ဖိတ်ကြားအပ်ပါသည်။`;

export const FORMAL_JA = `謹啓

皆様におかれましては
ますますご清祥のことと
お慶び申し上げます

このたび 私たちは
結婚することになりました
つきましては 日頃お世話になっております皆様に
感謝を込めて ささやかな小宴を
催したく存じます

ご多用中 誠に恐縮ではございますが
ぜひご出席をいただきたく
ご案内申し上げます

謹白
${weddingConfig.couple.display.ja}`;

export const FORMAL_EN = `Together with their families,
${weddingConfig.families.groomParents.en}
and
${weddingConfig.families.brideParents.en}
cordially request the honor of your presence
at the wedding celebration of
${weddingConfig.couple.display.en}`;

export type WeddingConfig = typeof weddingConfig;
