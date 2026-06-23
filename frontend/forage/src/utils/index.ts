import dayjs from "dayjs";
import type { DateRange } from "./dateRange";

/**
 *
 */
export function nextFrame(callback: () => void) {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}

/**
 *
 */
export function hasEmailValidationError(email: string): "missing_required" | "invalid" | null {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email.trim()) return "missing_required";
  if (!emailRegex.test(email)) return "invalid";
  return null;
}

/**
 * Capitalize
 *
 * @export
 * @param {string} str
 * @returns {string}
 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Is value defined? Useful for array type narrowing
 *
 * @export
 * @template T
 * @param {(T | undefined)} value
 * @returns {value is T}
 */
export function isNotUndefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

/********************* Date *************************/

/**
 *
 * Date range to string
 *
 * @export
 * @param {boolean} dateRangeEnabled
 * @param {([Date | string | null, Date | string | null])} dateRange
 * @returns {(string | null)}
 */
export function getDateRangeString(
  dateRangeEnabled: boolean,
  dateRange: [Date | string | null, Date | string | null],
): string | null {
  if (!dateRangeEnabled || !dateRange[0] || !dateRange[1]) return null;
  return [dateRange[0], dateRange[1]]
    .map((v) =>
      formatDateTime(v, {
        localeStringOptions: {
          year: "numeric",
          day: "numeric",
          month: "numeric",
        },
      }),
    )
    .join(" - ");
}

/**
 *
 */
export function sortByDate<T extends Date | string>(a?: T, b?: T, order = "asc", nullsLast = true) {
  const isNullA = a == null;
  const isNullB = b == null;
  if (isNullA && isNullB) return 0;
  if (isNullA) return nullsLast ? 1 : -1;
  if (isNullB) return nullsLast ? -1 : 1;
  const dateA = new Date(a).getTime();
  const dateB = new Date(b).getTime();
  if (isNaN(dateA) || isNaN(dateB)) return 0;
  const diff = dateA - dateB;
  return order === "asc" ? diff : -diff;
}

/**
 * Generic date format
 *
 * @export
 * @param {(string | Date | number)} input
 * @param {?{
 *     useToday?: boolean;
 *     useYesterday?: boolean;
 *     localeStringOptions?: Intl.DateTimeFormatOptions;
 *   }} [opts]
 * @returns {string}
 */
export function formatDateTime(
  input: string | Date | number,
  opts?: {
    useToday?: boolean;
    useYesterday?: boolean;
    localeStringOptions?: Intl.DateTimeFormatOptions;
  },
): string {
  if (!input) return input.toString();
  const {
    useToday = false,
    useYesterday = false,
    localeStringOptions = {
      year: "numeric",
      month: "long",
      day: "2-digit",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    },
  } = opts || {};

  try {
    let date: Date;
    if (input instanceof Date) {
      date = input;
    } else {
      date = new Date(input);
    }

    if (isNaN(date.getTime())) {
      return input.toString();
    }

    if (useToday || useYesterday) {
      const now = new Date();
      const timeString = date.toLocaleTimeString(undefined, {
        hour: localeStringOptions.hour || "2-digit",
        minute: localeStringOptions.minute || "2-digit",
      });
      if (useToday) {
        const isToday =
          date.getFullYear() === now.getFullYear() &&
          date.getMonth() === now.getMonth() &&
          date.getDate() === now.getDate();
        if (isToday) return `Today, ${timeString}`;
      }
      if (useYesterday) {
        const isYesterday =
          date.getFullYear() === now.getFullYear() &&
          date.getMonth() === now.getMonth() &&
          date.getDate() === now.getDate() - 1;
        if (isYesterday) return `Yesterday, ${timeString}`;
      }
    }

    return date.toLocaleString(undefined, localeStringOptions);
  } catch {
    return input.toString();
  }
}

/**
 *
 */
export const toMonthIndex = (date: Date) => {
  const value = dayjs(date);
  return value.year() * 12 + value.month();
};

/**
 *
 */
export const monthsBetween = (start: Date, end: Date) => toMonthIndex(end) - toMonthIndex(start);

/**
 *
 */
export const addMonths = (date: Date, months: number) => dayjs(date).add(months, "month").toDate();

/**
 *
 */
export const addDays = (date: Date, days: number) => dayjs(date).add(days, "day").toDate();

/**
 *
 */
export const startOfMonth = (date: Date) => dayjs(date).startOf("month").toDate();

/**
 *
 */
export const startOfDay = (date: Date) => dayjs(date).startOf("day").toDate();

/**
 *
 */
export const daysBetween = (start: Date, end: Date) =>
  dayjs(end).startOf("day").diff(dayjs(start).startOf("day"), "day");

/**
 *
 */
export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/**
 *
 */
export const normalizeDate = (input: Date | string | number | null | undefined) => {
  if (!input) return null;
  const parsed = dayjs(input);
  return parsed.isValid() ? parsed.toDate() : null;
};

/**
 *
 */
export const formatRangeLabel = (range: DateRange) => {
  if (!range || (!range[0] && !range[1])) return "All time";
  const [start, end] = range;
  const formattedStart = start
    ? formatDateTime(start, { localeStringOptions: { month: "short", year: "numeric" } })
    : "Anytime";
  const formattedEnd = end
    ? formatDateTime(end, { localeStringOptions: { month: "short", year: "numeric" } })
    : "Today";
  return `${formattedStart} - ${formattedEnd}`;
};
