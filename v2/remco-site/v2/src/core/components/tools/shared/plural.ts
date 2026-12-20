/**
 * @name plural
 * @description Formats a count with its noun in singular or plural, with a thousands separator.
 * @example plural(1, "line") // "1 line"
 */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
    return `${count.toLocaleString()} ${count === 1 ? singular : pluralForm}`
}
