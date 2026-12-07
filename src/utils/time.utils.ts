import { Nullable } from '@/utility-types';
import { DateTime } from 'luxon';

/**
 * Extracts the year from an ISO date string
 */
export const getYear = (date: Nullable<string>): Nullable<number> => {
  const dateTime = date ? DateTime.fromISO(date) : null;
  return dateTime?.isValid ? dateTime.year : null;
};

/**
 * Returns the current date/time as an ISO string
 */
export const getISODateNow = (): string => {
  return DateTime.now().toUTC().toISO();
};

export const getBackupTime = (): string => {
  return DateTime.now().toFormat('yyyy-MM-dd_HH-mm-ss');
};

/**
 * Winter holiday decorations are shown from December 1 to January 14
 */
export const isWinterHolidaySeason = (date: DateTime = DateTime.now()): boolean => {
  return date.month === 12 || (date.month === 1 && date.day <= 14);
};
