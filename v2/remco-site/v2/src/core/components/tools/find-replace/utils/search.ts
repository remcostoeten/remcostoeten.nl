import { LIVE_PREVIEW_CHAR_LIMIT, MATCH_LIMIT } from '../constants'
import type {
    FindOptions,
    LiveComputation,
    Match,
    ReplaceMode,
    ReplaceResult,
    SearchResult
} from '../types'

function escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

type BuiltPattern = { ok: true; regex: RegExp } | { ok: false; error: string }

/**
 * @name buildSearchRegex
 * @description Builds the effective search RegExp from the raw query and active options. Non-regex queries are escaped literally; whole-word wraps the source in word boundaries.
 * @example buildSearchRegex(search, options)
 */
export function buildSearchRegex(search: string, options: FindOptions): BuiltPattern {
    const source = options.regex ? search : escapeRegExp(search)
    const wrapped = options.wholeWord ? `\\b(?:${source})\\b` : source
    const flags = [
        'g',
        options.caseSensitive ? '' : 'i',
        options.regex && options.multiline ? 'm' : ''
    ].join('')

    try {
        return { ok: true, regex: new RegExp(wrapped, flags) }
    } catch (error) {
        return {
            ok: false,
            error: `Invalid pattern: ${error instanceof Error ? error.message : 'Invalid expression'}`
        }
    }
}

export function findMatches(text: string, search: string, options: FindOptions): SearchResult {
    if (search === '') return { ok: true, matches: [], truncated: false }

    const built = buildSearchRegex(search, options)
    if (!built.ok) return { ok: false, error: built.error }

    const matches: Match[] = []
    const { regex } = built
    let truncated = false
    let match = regex.exec(text)

    while (match !== null) {
        matches.push({ start: match.index, end: match.index + match[0].length })
        if (match[0].length === 0) regex.lastIndex += 1
        if (matches.length >= MATCH_LIMIT) {
            truncated = true
            break
        }
        match = regex.exec(text)
    }

    return { ok: true, matches, truncated }
}

function applyCasePattern(source: string, value: string): string {
    if (source === '' || value === '') return value
    const letters = source.replace(/[^a-zA-Z]/g, '')
    if (letters !== '' && letters === letters.toUpperCase()) {
        return value.toUpperCase()
    }
    if (letters !== '' && letters === letters.toLowerCase()) {
        return value.toLowerCase()
    }
    if (/^[A-Z]/.test(source)) {
        return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
    }
    return value
}

function expandReplacementTemplate(
    template: string,
    matched: string,
    groups: (string | undefined)[]
): string {
    return template.replace(/\$(\$|&|\d{1,2})/g, (token, marker: string) => {
        if (marker === '$') return '$'
        if (marker === '&') return matched
        const index = Number(marker)
        if (index >= 1 && index <= groups.length) return groups[index - 1] ?? ''
        return token
    })
}

function trimOutput(text: string): string {
    return text
        .split('\n')
        .map((line) => line.replace(/[ \t]+$/, ''))
        .join('\n')
        .replace(/^\n+|\n+$/g, '')
}

function countMatches(regex: RegExp, text: string): number {
    const counter = new RegExp(regex.source, regex.flags)
    let total = 0
    let match = counter.exec(text)
    while (match !== null) {
        total += 1
        if (match[0].length === 0) counter.lastIndex += 1
        match = counter.exec(text)
    }
    return total
}

/**
 * @name applyReplacement
 * @description Replaces occurrences of the search pattern in `text`. Supports `$1`-style group references in regex mode and case-preserving substitution. With `options.extract` it returns only the replaced matches, one per line, or the raw matches when the replacement is empty.
 * @example applyReplacement(text, search, replaceValue, options, mode)
 */
export function applyReplacement(
    text: string,
    search: string,
    replaceValue: string,
    options: FindOptions,
    mode: ReplaceMode
): ReplaceResult {
    if (search === '') return { ok: true, text, count: 0 }

    const built = buildSearchRegex(search, options)
    if (!built.ok) return { ok: false, error: built.error }

    const needsTotal = mode === 'last' || (typeof mode === 'object' && 'fromLast' in mode)
    const total = needsTotal ? countMatches(built.regex, text) : 0

    function shouldReplace(occurrence: number, matched: string): boolean {
        if (mode === 'all') return true
        if (mode === 'first') return occurrence === 0
        if (mode === 'last') return occurrence === total - 1
        if ('nth' in mode) return occurrence === mode.nth
        if ('after' in mode) return occurrence > mode.after
        if ('fromLast' in mode) return occurrence === total - 1 - mode.fromLast
        if (mode.allExcept === '') return true
        return !matched.toLowerCase().includes(mode.allExcept.toLowerCase())
    }

    let count = 0
    let occurrence = -1
    const extracted: string[] = []

    const result = text.replace(built.regex, (...args) => {
        const matched = args[0] as string
        occurrence += 1

        if (!shouldReplace(occurrence, matched)) return matched

        const offsetIndex = args.findIndex((arg, index) => index > 0 && typeof arg === 'number')
        const groups = args.slice(1, offsetIndex) as (string | undefined)[]

        let substitution = options.regex
            ? expandReplacementTemplate(replaceValue, matched, groups)
            : replaceValue

        if (options.preserveCase) {
            substitution = applyCasePattern(matched, substitution)
        }

        count += 1
        if (options.extract) extracted.push(replaceValue === '' ? matched : substitution)
        return substitution
    })

    const output = options.extract ? extracted.join('\n') : result
    const finalText = options.trimWhitespace ? trimOutput(output) : output
    return { ok: true, text: finalText, count }
}

/**
 * @name computeLive
 * @description Runs the live search and the live replace preview for the editor in one pass. The preview is null when there is no search, the text is over the preview limit, or the pattern is invalid.
 * @example computeLive(input, search, replace, options)
 */
export function computeLive(
    text: string,
    search: string,
    replaceValue: string,
    options: FindOptions
): LiveComputation {
    const result = findMatches(text, search, options)
    if (!result.ok || search === '' || text.length > LIVE_PREVIEW_CHAR_LIMIT) {
        return { search: result, preview: null }
    }
    const preview = applyReplacement(text, search, replaceValue, options, 'all')
    return { search: result, preview: preview.ok ? preview : null }
}

export function getLineAndColumn(text: string, offset: number): { line: number; column: number } {
    let line = 1
    let lastBreak = -1
    for (let index = 0; index < offset; index += 1) {
        if (text.charCodeAt(index) === 10) {
            line += 1
            lastBreak = index
        }
    }
    return { line, column: offset - lastBreak }
}
