export type FestivalThemeId =
  | "christmas"
  | "new-year"
  | "pongal"
  | "republic-day"
  | "valentines"
  | "holi"
  | "tamil-new-year"
  | "eid"
  | "independence-day"
  | "ganesh"
  | "dussehra"
  | "diwali";

export interface FestivalConfig {
  id: FestivalThemeId;
  name: string;
  greeting: string;
  accentHex: string;
  secondaryHex: string;
  particleType: "snow" | "confetti" | "sparks" | "petals" | "tricolor";
}

export const FESTIVALS: Record<FestivalThemeId, FestivalConfig> = {
  christmas: {
    id: "christmas",
    name: "Christmas",
    greeting: "Merry Christmas! 🎄",
    accentHex: "#0F6B4E",
    secondaryHex: "#C8102E",
    particleType: "snow",
  },
  "new-year": {
    id: "new-year",
    name: "New Year",
    greeting: "Happy New Year! 🎉",
    accentHex: "#7C3AED",
    secondaryHex: "#F59E0B",
    particleType: "confetti",
  },
  pongal: {
    id: "pongal",
    name: "Pongal",
    greeting: "இனிய பொங்கல் வாழ்த்துக்கள்! 🌾",
    accentHex: "#D97706",
    secondaryHex: "#15803D",
    particleType: "petals",
  },
  "republic-day": {
    id: "republic-day",
    name: "Republic Day",
    greeting: "Happy Republic Day 🇮🇳",
    accentHex: "#EA580C",
    secondaryHex: "#16A34A",
    particleType: "tricolor",
  },
  valentines: {
    id: "valentines",
    name: "Valentine's Day",
    greeting: "Spreading Love & Good Rankings ❤️",
    accentHex: "#E11D48",
    secondaryHex: "#FB7185",
    particleType: "petals",
  },
  holi: {
    id: "holi",
    name: "Holi",
    greeting: "Happy Holi! 🎨",
    accentHex: "#EC4899",
    secondaryHex: "#06B6D4",
    particleType: "confetti",
  },
  "tamil-new-year": {
    id: "tamil-new-year",
    name: "Tamil Puthandu",
    greeting: "தமிழ் புத்தாண்டு வாழ்த்துக்கள்! ✨",
    accentHex: "#CA8A04",
    secondaryHex: "#B91C1C",
    particleType: "petals",
  },
  eid: {
    id: "eid",
    name: "Eid Mubarak",
    greeting: "Eid Mubarak! 🌙",
    accentHex: "#047857",
    secondaryHex: "#FBBF24",
    particleType: "sparks",
  },
  "independence-day": {
    id: "independence-day",
    name: "Independence Day",
    greeting: "Happy Independence Day 🇮🇳",
    accentHex: "#EA580C",
    secondaryHex: "#16A34A",
    particleType: "tricolor",
  },
  ganesh: {
    id: "ganesh",
    name: "Vinayagar Chaturthi",
    greeting: "விநாயகர் சதுர்த்தி வாழ்த்துக்கள்! 🪔",
    accentHex: "#D97706",
    secondaryHex: "#DC2626",
    particleType: "petals",
  },
  dussehra: {
    id: "dussehra",
    name: "Ayudha Pooja & Dussehra",
    greeting: "ஆயுத பூஜை நல்வாழ்த்துக்கள்! 🌼",
    accentHex: "#EA580C",
    secondaryHex: "#FACC15",
    particleType: "petals",
  },
  diwali: {
    id: "diwali",
    name: "Deepavali",
    greeting: "Happy Deepavali! 🪔✨",
    accentHex: "#F59E0B",
    secondaryHex: "#DC2626",
    particleType: "sparks",
  },
};

// Multi-year lunar / movable festival windows [YYYY-MM-DD start, YYYY-MM-DD end, id] (2026-2030)
const MOVABLE_WINDOWS: [string, string, FestivalThemeId][] = [
  // 2026
  ["2026-03-03", "2026-03-05", "holi"],
  ["2026-03-19", "2026-03-22", "eid"],
  ["2026-09-13", "2026-09-15", "ganesh"],
  ["2026-10-18", "2026-10-21", "dussehra"],
  ["2026-11-06", "2026-11-10", "diwali"],
  // 2027
  ["2027-03-09", "2027-03-11", "eid"],
  ["2027-03-21", "2027-03-23", "holi"],
  ["2027-09-03", "2027-09-05", "ganesh"],
  ["2027-10-08", "2027-10-11", "dussehra"],
  ["2027-10-27", "2027-10-31", "diwali"],
  // 2028
  ["2028-02-26", "2028-02-28", "eid"],
  ["2028-03-10", "2028-03-12", "holi"],
  ["2028-08-22", "2028-08-24", "ganesh"],
  ["2028-09-26", "2028-09-29", "dussehra"],
  ["2028-10-15", "2028-10-19", "diwali"],
  // 2029
  ["2029-02-14", "2029-02-16", "eid"],
  ["2029-02-28", "2029-03-02", "holi"],
  ["2029-09-10", "2029-09-12", "ganesh"],
  ["2029-10-15", "2029-10-18", "dussehra"],
  ["2029-11-03", "2029-11-07", "diwali"],
  // 2030
  ["2030-02-04", "2030-02-06", "eid"],
  ["2030-03-19", "2030-03-21", "holi"],
  ["2030-09-01", "2030-09-03", "ganesh"],
  ["2030-10-04", "2030-10-07", "dussehra"],
  ["2030-10-24", "2030-10-28", "diwali"],
];

export function getIstDateParts(date: Date = new Date()): {
  isoDate: string;
  month: number;
  day: number;
} {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const isoDate = formatter.format(date); // YYYY-MM-DD
  const [, mm, dd] = isoDate.split("-");
  return {
    isoDate,
    month: Number(mm),
    day: Number(dd),
  };
}

export function getActiveFestival(now: Date = new Date()): FestivalConfig | null {
  const { isoDate, month, day } = getIstDateParts(now);

  // 1. Check multi-year lunar festivals first
  for (const [start, end, id] of MOVABLE_WINDOWS) {
    if (isoDate >= start && isoDate <= end) {
      return FESTIVALS[id];
    }
  }

  // 2. Fixed annual festivals (auto-repeat every year)
  if ((month === 12 && day >= 29) || (month === 1 && day <= 5)) {
    return FESTIVALS["new-year"];
  }
  if (month === 1 && day >= 13 && day <= 17) {
    return FESTIVALS.pongal;
  }
  if (month === 1 && day >= 25 && day <= 27) {
    return FESTIVALS["republic-day"];
  }
  if (month === 2 && day >= 13 && day <= 15) {
    return FESTIVALS.valentines;
  }
  if (month === 4 && day >= 13 && day <= 15) {
    return FESTIVALS["tamil-new-year"];
  }
  if (month === 8 && day >= 14 && day <= 16) {
    return FESTIVALS["independence-day"];
  }
  if (month === 12 && day >= 10 && day <= 28) {
    return FESTIVALS.christmas;
  }

  return null;
}

export function getFestivalById(rawId: string | null | undefined): FestivalConfig | null {
  if (!rawId) return null;
  const key = rawId.trim().toLowerCase() as FestivalThemeId;
  return FESTIVALS[key] || null;
}
