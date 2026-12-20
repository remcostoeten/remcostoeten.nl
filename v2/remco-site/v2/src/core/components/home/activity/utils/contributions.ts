import type { IsoDate } from '@/types/semantics'

const dayMs = 86400000
const dateFormat = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
})
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' })

/**
 * @name contributionDate
 * @description Returns the UTC date of the contribution day at the given grid index, counted from the calendar's first day.
 * @example contributionDate("2025-12-14", 7);
 */
export function contributionDate(start: IsoDate, index: number) {
    return new Date(Date.parse(start) + index * dayMs)
}

/**
 * @name formatContributionDay
 * @description Formats a contribution day as a short weekday, day and month label.
 * @example formatContributionDay("2025-12-14", 0);
 */
export function formatContributionDay(start: IsoDate, index: number) {
    return dateFormat.format(contributionDate(start, index))
}

/**
 * @name formatContributionMonth
 * @description Formats a date as a short English month name, optionally with the year.
 * @example formatContributionMonth(contributionDate("2025-12-14", 0), true);
 */
export function formatContributionMonth(date: Date, withYear = false) {
    const month = monthFormat.format(date)
    return withYear ? `${month} ${date.getUTCFullYear()}` : month
}

/**
 * @name contributionLevel
 * @description Buckets a daily contribution count into the five heatmap intensity levels.
 * @example const level = contributionLevel(12);
 */
export function contributionLevel(count: number) {
    if (count === 0) return 0
    if (count <= 3) return 1
    if (count <= 10) return 2
    if (count <= 25) return 3
    return 4
}
