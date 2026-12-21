import type { SvgItem } from '../types'
import { filenameFor, uniqueName } from './format-name'

const DUPLICATE_NOTICE = 'A duplicate component name was resolved automatically.'

/**
 * @name mergeItems
 * @description Carries id, name, component, filename, notices and settings over from previous items whose markup is unchanged, so editing the source keeps renames, settings, selection and focus. New items get a component name that does not clash with the kept ones.
 * @example
 * setItems((previous) => mergeItems(previous, normalizeSources(result.sources)))
 */
export function mergeItems(previous: SvgItem[], next: SvgItem[]): SvgItem[] {
    const pool = new Map<string, SvgItem[]>()
    for (const item of previous) {
        const matches = pool.get(item.source.markup) ?? []
        matches.push(item)
        pool.set(item.source.markup, matches)
    }

    const merged = next.map((item) => {
        const match = pool.get(item.source.markup)?.shift()
        if (!match) return { item, kept: false }
        return {
            item: {
                ...item,
                id: match.id,
                name: match.name,
                component: match.component,
                filename: match.filename,
                notices: match.notices,
                settings: match.settings
            },
            kept: true
        }
    })

    const usedComponents = new Set(
        merged.filter((entry) => entry.kept).map((entry) => entry.item.component)
    )
    const usedIds = new Set(merged.filter((entry) => entry.kept).map((entry) => entry.item.id))

    return merged.map(({ item, kept }) => {
        if (kept) return item
        const component = uniqueName(item.component, usedComponents)
        let id = item.id
        let suffix = 2
        while (usedIds.has(id)) id = `${item.id}-${suffix++}`
        usedIds.add(id)
        if (component === item.component && id === item.id) return item
        return {
            ...item,
            id,
            component,
            filename: filenameFor(component),
            notices:
                component === item.component || item.notices.includes(DUPLICATE_NOTICE)
                    ? item.notices
                    : [...item.notices, DUPLICATE_NOTICE]
        }
    })
}
