export interface AgeInfo {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  /** Days until the next birthday (0 = today is the birthday). */
  daysToBirthday: number;
  /** 0–100 progress through the current age-year toward the next birthday. */
  yearPct: number;
  /** True when today is the birthday. */
  isBirthday: boolean;
  /** Date of the upcoming birthday. */
  nextBirthday: Date;
}

const DAY = 86_400_000;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Calendar-accurate age breakdown of `now` relative to `birth`. */
export function getAgeInfo(birth: Date, now: Date): AgeInfo {
  const b = startOfDay(birth);
  const t = startOfDay(now);

  // Guard against future / invalid birth dates.
  if (t.getTime() < b.getTime()) {
    return {
      years: 0,
      months: 0,
      days: 0,
      totalDays: 0,
      daysToBirthday: 0,
      yearPct: 0,
      isBirthday: false,
      nextBirthday: b,
    };
  }

  let years = t.getFullYear() - b.getFullYear();
  let months = t.getMonth() - b.getMonth();
  let days = t.getDate() - b.getDate();

  if (days < 0) {
    months -= 1;
    // Days in the month before `t`.
    const daysInPrevMonth = new Date(t.getFullYear(), t.getMonth(), 0).getDate();
    days += daysInPrevMonth;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.floor((t.getTime() - b.getTime()) / DAY);

  // Last & next birthday anchors (local time).
  let lastBday = new Date(t.getFullYear(), b.getMonth(), b.getDate());
  if (lastBday.getTime() > t.getTime()) {
    lastBday = new Date(t.getFullYear() - 1, b.getMonth(), b.getDate());
  }
  let nextBday = new Date(t.getFullYear(), b.getMonth(), b.getDate());
  if (nextBday.getTime() <= t.getTime()) {
    nextBday = new Date(t.getFullYear() + 1, b.getMonth(), b.getDate());
  }

  const isBirthday = t.getMonth() === b.getMonth() && t.getDate() === b.getDate();
  const daysToBirthday = isBirthday
    ? 0
    : Math.round((nextBday.getTime() - t.getTime()) / DAY);

  const yearSpan = Math.max(1, Math.round((nextBday.getTime() - lastBday.getTime()) / DAY));
  const elapsed = Math.round((t.getTime() - lastBday.getTime()) / DAY);
  const yearPct = Math.max(0, Math.min(100, (elapsed / yearSpan) * 100));

  return {
    years,
    months,
    days,
    totalDays,
    daysToBirthday,
    yearPct,
    isBirthday,
    nextBirthday: nextBday,
  };
}

interface AgeStrings {
  yearsOld: (n: number) => string;
  yearsShort: string;
  monthsShort: string;
  daysShort: string;
  monthsDays: (m: number, d: number) => string;
  birthdayIn: (n: number) => string;
  birthdayToday: string;
  totalDays: (n: number) => string;
  statYears: string;
  statMonths: string;
  statDays: string;
}

function nf(locale: string, n: number): string {
  try {
    return new Intl.NumberFormat(locale).format(n);
  } catch {
    return String(n);
  }
}

const STRINGS: Record<string, (locale: string) => AgeStrings> = {
  en: (l) => ({
    yearsOld: (n) => `${n} years old`,
    yearsShort: "yrs",
    monthsShort: "mo",
    daysShort: "days",
    monthsDays: (m, d) => `${m} ${m === 1 ? "month" : "months"}, ${d} ${d === 1 ? "day" : "days"}`,
    birthdayIn: (n) => `🎂 Next birthday in ${n} ${n === 1 ? "day" : "days"}`,
    birthdayToday: "🎂 Happy birthday!",
    totalDays: (n) => `${nf(l, n)} days lived`,
    statYears: "YEARS",
    statMonths: "MONTHS",
    statDays: "DAYS",
  }),
  ko: (l) => ({
    yearsOld: (n) => `만 ${n}세`,
    yearsShort: "년",
    monthsShort: "개월",
    daysShort: "일",
    monthsDays: (m, d) => `${m}개월 ${d}일`,
    birthdayIn: (n) => `🎂 생일까지 ${n}일`,
    birthdayToday: "🎂 생일 축하해요!",
    totalDays: (n) => `태어난 지 ${nf(l, n)}일`,
    statYears: "년",
    statMonths: "개월",
    statDays: "일",
  }),
  ja: (l) => ({
    yearsOld: (n) => `${n}歳`,
    yearsShort: "歳",
    monthsShort: "ヶ月",
    daysShort: "日",
    monthsDays: (m, d) => `${m}ヶ月 ${d}日`,
    birthdayIn: (n) => `🎂 誕生日まで${n}日`,
    birthdayToday: "🎂 お誕生日おめでとう！",
    totalDays: (n) => `生後${nf(l, n)}日`,
    statYears: "年",
    statMonths: "ヶ月",
    statDays: "日",
  }),
  zh: (l) => ({
    yearsOld: (n) => `${n}岁`,
    yearsShort: "岁",
    monthsShort: "月",
    daysShort: "天",
    monthsDays: (m, d) => `${m}个月${d}天`,
    birthdayIn: (n) => `🎂 距生日还有${n}天`,
    birthdayToday: "🎂 生日快乐！",
    totalDays: (n) => `已度过${nf(l, n)}天`,
    statYears: "年",
    statMonths: "月",
    statDays: "天",
  }),
  de: (l) => ({
    yearsOld: (n) => `${n} Jahre alt`,
    yearsShort: "J.",
    monthsShort: "Mon.",
    daysShort: "Tage",
    monthsDays: (m, d) => `${m} ${m === 1 ? "Monat" : "Monate"}, ${d} ${d === 1 ? "Tag" : "Tage"}`,
    birthdayIn: (n) => `🎂 Geburtstag in ${n} ${n === 1 ? "Tag" : "Tagen"}`,
    birthdayToday: "🎂 Alles Gute zum Geburtstag!",
    totalDays: (n) => `${nf(l, n)} Tage gelebt`,
    statYears: "JAHRE",
    statMonths: "MONATE",
    statDays: "TAGE",
  }),
  fr: (l) => ({
    yearsOld: (n) => `${n} ans`,
    yearsShort: "ans",
    monthsShort: "mois",
    daysShort: "jours",
    monthsDays: (m, d) => `${m} mois, ${d} ${d === 1 ? "jour" : "jours"}`,
    birthdayIn: (n) => `🎂 Anniversaire dans ${n} ${n === 1 ? "jour" : "jours"}`,
    birthdayToday: "🎂 Joyeux anniversaire !",
    totalDays: (n) => `${nf(l, n)} jours vécus`,
    statYears: "ANS",
    statMonths: "MOIS",
    statDays: "JOURS",
  }),
  es: (l) => ({
    yearsOld: (n) => `${n} años`,
    yearsShort: "años",
    monthsShort: "meses",
    daysShort: "días",
    monthsDays: (m, d) => `${m} ${m === 1 ? "mes" : "meses"}, ${d} ${d === 1 ? "día" : "días"}`,
    birthdayIn: (n) => `🎂 Cumpleaños en ${n} ${n === 1 ? "día" : "días"}`,
    birthdayToday: "🎂 ¡Feliz cumpleaños!",
    totalDays: (n) => `${nf(l, n)} días vividos`,
    statYears: "AÑOS",
    statMonths: "MESES",
    statDays: "DÍAS",
  }),
};

export function getAgeStrings(locale: string): AgeStrings {
  const lang = locale.slice(0, 2).toLowerCase();
  return (STRINGS[lang] ?? STRINGS.en)(locale);
}
