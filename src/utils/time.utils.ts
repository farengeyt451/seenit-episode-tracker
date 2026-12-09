import { Nullable } from '@/utility-types';

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 60 * 60 * 1000],
  ['month', 30 * 24 * 60 * 60 * 1000],
  ['week', 7 * 24 * 60 * 60 * 1000],
  ['day', 24 * 60 * 60 * 1000],
  ['hour', 60 * 60 * 1000],
  ['minute', 60 * 1000],
  ['second', 1000],
];

const pad = (value: number): string => String(value).padStart(2, '0');

/**
 * Extracts the year from an ISO date string
 */
export const getYear = (date: Nullable<string>): Nullable<number> => {
  // Read the year from the string itself: `new Date('2020-01-01')` is UTC midnight,
  // which is still 2019 in negative-offset time zones
  const match = date?.match(/^\d{4}/);
  return match && !Number.isNaN(Date.parse(date!)) ? Number(match[0]) : null;
};

/**
 * Returns the current date/time as an ISO string
 */
export const getISODateNow = (): string => {
  return new Date().toISOString();
};

export const getBackupTime = (): string => {
  const now = new Date();
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;

  return `${date}_${time}`;
};

/**
 * Returns true when ISO date `a` is later than ISO date `b`; false if either is invalid
 */
export const isISODateAfter = (a: string, b: string): boolean => {
  return Date.parse(a) > Date.parse(b);
};

/**
 * Formats an ISO date relative to now, e.g. "5 min. ago"; null for invalid dates
 */
export const formatRelativeTime = (date: string): Nullable<string> => {
  const diff = Date.parse(date) - Date.now();
  if (Number.isNaN(diff)) return null;

  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: 'always', style: 'short' });
  const [unit, ms] = RELATIVE_UNITS.find(([, unitMs]) => Math.abs(diff) >= unitMs) ?? RELATIVE_UNITS.at(-1)!;

  return formatter.format(Math.trunc(diff / ms), unit);
};
