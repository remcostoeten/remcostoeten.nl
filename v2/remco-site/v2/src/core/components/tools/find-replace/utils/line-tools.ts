type ListKind = 'js' | 'sql'

export type CaseKind =
    | 'lower'
    | 'upper'
    | 'title'
    | 'sentence'
    | 'camel'
    | 'pascal'
    | 'snake'
    | 'kebab'
    | 'constant'

function mapLines(text: string, transform: (line: string) => string): string {
    return text.split('\n').map(transform).join('\n')
}

function contentLines(text: string): string[] {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line !== '')
}

/**
 * @name unescapeSeparator
 * @description Turns the typed escapes `\n` and `\t` in a separator field into a real newline and tab.
 * @example unescapeSeparator("\\t")
 */
export function unescapeSeparator(value: string): string {
    return value.replace(/\\n/g, '\n').replace(/\\t/g, '\t')
}

/**
 * @name addAffixes
 * @description Adds a prefix and a suffix to every non-empty line.
 * @example addAffixes("a\nb", "- ", ";")
 */
export function addAffixes(text: string, prefix: string, suffix: string): string {
    return mapLines(text, (line) => (line.trim() === '' ? line : `${prefix}${line}${suffix}`))
}

/**
 * @name numberLines
 * @description Numbers every non-empty line as `1. `, `2. `, padded so the text lines up.
 * @example numberLines("a\nb")
 */
export function numberLines(text: string): string {
    const total = contentLines(text).length
    const width = String(total).length
    let index = 0
    return mapLines(text, (line) => {
        if (line.trim() === '') return line
        index += 1
        return `${String(index).padStart(width, ' ')}. ${line}`
    })
}

/**
 * @name joinLines
 * @description Joins the non-empty lines with a separator.
 * @example joinLines("a\nb", ", ")
 */
export function joinLines(text: string, separator: string): string {
    return contentLines(text).join(separator)
}

/**
 * @name splitToLines
 * @description Splits text on a separator and puts every trimmed, non-empty part on its own line.
 * @example splitToLines("a, b", ",")
 */
export function splitToLines(text: string, separator: string): string {
    if (separator === '') return text
    return text
        .split(separator)
        .map((part) => part.trim())
        .filter((part) => part !== '')
        .join('\n')
}

/**
 * @name toListLiteral
 * @description Turns the non-empty lines into a JavaScript array or a SQL `IN` list with quoted values.
 * @example toListLiteral("a\nb", "sql")
 */
export function toListLiteral(text: string, kind: ListKind): string {
    const items = contentLines(text)
    if (kind === 'js') return `[${items.map((item) => JSON.stringify(item)).join(', ')}]`
    return `(${items.map((item) => `'${item.replace(/'/g, "''")}'`).join(', ')})`
}

function splitWords(line: string): string[] {
    return line
        .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2')
        .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
        .split(/[^\p{L}\p{N}]+/u)
        .filter((word) => word !== '')
}

function capitalize(word: string): string {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
}

function convertLine(line: string, kind: CaseKind): string {
    if (kind === 'lower') return line.toLowerCase()
    if (kind === 'upper') return line.toUpperCase()
    if (kind === 'title') return line.replace(/\p{L}[\p{L}\p{N}']*/gu, capitalize)
    if (kind === 'sentence') {
        return line
            .toLowerCase()
            .replace(/(^\s*\p{L})|([.!?]\s+\p{L})/gu, (part) => part.toUpperCase())
    }
    const words = splitWords(line)
    if (words.length === 0) return line
    const indent = line.match(/^\s*/)?.[0] ?? ''
    if (kind === 'camel') {
        return (
            indent +
            words
                .map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word)))
                .join('')
        )
    }
    if (kind === 'pascal') return indent + words.map(capitalize).join('')
    if (kind === 'snake') return indent + words.map((word) => word.toLowerCase()).join('_')
    if (kind === 'kebab') return indent + words.map((word) => word.toLowerCase()).join('-')
    return indent + words.map((word) => word.toUpperCase()).join('_')
}

/**
 * @name convertCase
 * @description Converts every line to a letter case: lower, upper, Title, Sentence, camelCase, PascalCase, snake_case, kebab-case or CONSTANT_CASE.
 * @example convertCase("user id", "camel")
 */
export function convertCase(text: string, kind: CaseKind): string {
    return mapLines(text, (line) => convertLine(line, kind))
}
