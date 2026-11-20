import type { Locale } from './locales.ts';

const ISO_YEAR_MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;

const PRESENT_LABEL: Readonly<Record<Locale, string>> = {
  es: 'Actualidad',
  en: 'Present',
};

const INTL_LOCALE: Readonly<Record<Locale, string>> = {
  es: 'es-ES',
  en: 'en-US',
};

export interface ParsedYearMonth {
  readonly year: number;
  readonly month: number;
}

export function parseIsoYearMonth(value: string): ParsedYearMonth {
  const match = ISO_YEAR_MONTH_RE.exec(value);
  if (!match) {
    throw new Error(`Invalid ISO year-month "${value}". Expected format YYYY-MM (01-12).`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  if (year < 1970 || year > 2100) {
    throw new Error(`ISO year-month "${value}" has out-of-range year ${year}.`);
  }

  return { year, month };
}

export function isValidIsoYearMonth(value: string): boolean {
  try {
    parseIsoYearMonth(value);
    return true;
  } catch {
    return false;
  }
}

export function formatYearMonth(value: string, locale: Locale): string {
  const { year, month } = parseIsoYearMonth(value);
  const date = new Date(Date.UTC(year, month - 1, 1));
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function formatDateRange(
  startDate: string,
  endDate: string | null,
  locale: Locale,
): string {
  const start = parseIsoYearMonth(startDate);
  if (endDate !== null) {
    const end = parseIsoYearMonth(endDate);
    if (end.year < start.year || (end.year === start.year && end.month < start.month)) {
      throw new Error(
        `Invalid date range: endDate "${endDate}" precedes startDate "${startDate}".`,
      );
    }
  }

  const formattedStart = formatYearMonth(startDate, locale);
  const formattedEnd = endDate === null ? PRESENT_LABEL[locale] : formatYearMonth(endDate, locale);
  return `${formattedStart} – ${formattedEnd}`;
}
