export const contributionDays: readonly number[] = [
  12, 21, 25, 49, 45, 5, 167, 10, 13, 8, 0, 1, 19, 21, 40, 28, 33, 19, 14, 31, 21, 15, 0, 12, 16, 0,
  0, 9, 46, 15, 19, 25, 9, 16, 8, 2, 19, 0, 26, 14, 23, 17, 15, 7, 3, 0, 3, 52, 15, 13, 21, 0, 0, 0,
  0, 0, 0, 2, 1, 20, 4, 28, 9, 23, 34, 12, 26, 38, 8, 19, 4, 2, 4, 7, 22, 2, 5, 0, 0, 0, 0, 7, 2, 8,
  0, 0, 0, 14, 1, 92, 20, 13, 3, 0, 5, 1, 0, 0, 1, 16, 6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 7, 4,
  8, 1, 7, 2, 7, 3, 7, 11, 0, 0, 0, 8, 0, 0, 0, 3, 25, 0, 11, 5, 6, 25, 23, 6, 5, 0, 19, 0, 1, 7, 5,
  1, 2, 0, 3, 0, 10, 39, 2, 13, 13, 2, 0, 0, 10, 60, 55, 13, 12, 29, 47, 17, 46, 8, 13, 55, 3, 11,
  8, 9, 13, 20, 1, 1, 10, 7, 46, 9, 12, 0, 35, 4, 15, 11, 111, 29, 0, 10, 12, 27, 16, 59, 21, 35, 0,
  0, 1, 16, 15, 103, 12, 53, 39, 72, 38, 82, 28, 23, 10, 39, 21, 27, 30, 5, 2, 6, 5, 26, 17, 21, 68,
  74, 12, 20, 52, 44, 132, 43, 22, 14, 16, 8, 7, 16, 13, 0, 3, 2, 8, 0, 12, 7, 1, 29, 8, 2, 36, 76,
  35, 23, 1, 4, 4, 20, 21, 6, 13, 14, 11, 5, 12, 3, 2, 2, 1, 0, 0, 7, 5, 3, 1, 20, 1, 0, 0, 9, 9,
  18, 17, 6, 8, 43, 37, 49, 12, 6, 7, 3, 36, 17, 48, 21, 9, 28, 27, 56, 82, 11, 10, 22, 32, 4, 69,
  45, 39, 8, 12, 13, 30, 25, 77, 12, 26, 21, 9, 39, 19, 21, 14, 0, 2, 0, 0, 3, 33, 4, 7, 22, 20, 14,
  13, 24, 12, 22, 10, 15, 17, 19, 22, 2, 16, 27, 5, 7, 14, 271, 77, 3, 36, 8, 2, 2, 27, 21, 29, 25,
  8, 17, 0, 159, 16, 1,
];

export const contributionStart = Date.UTC(2025, 11, 7);

const dayMs = 86400000;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

/**
 * @name contributionDate
 * @description Returns the UTC date of the contribution day at the given grid index.
 * @example contributionDate(0); // 2025-12-07
 */
export function contributionDate(index: number) {
  return new Date(contributionStart + index * dayMs);
}

/**
 * @name formatContributionDay
 * @description Formats a contribution day as a short weekday, day and month label.
 * @example formatContributionDay(0); // "Sun 7 Dec"
 */
export function formatContributionDay(index: number) {
  return dateFormat.format(contributionDate(index));
}

/**
 * @name formatContributionMonth
 * @description Formats a date as a short English month name, optionally with the year.
 * @example formatContributionMonth(contributionDate(0), true); // "Dec 2025"
 */
export function formatContributionMonth(date: Date, withYear = false) {
  const month = monthFormat.format(date);
  return withYear ? `${month} ${date.getUTCFullYear()}` : month;
}

/**
 * @name contributionLevel
 * @description Buckets a daily contribution count into the five heatmap intensity levels.
 * @example contributionLevel(12); // 3
 */
export function contributionLevel(count: number) {
  if (count === 0) return 0;
  if (count <= 3) return 1;
  if (count <= 10) return 2;
  if (count <= 25) return 3;
  return 4;
}
