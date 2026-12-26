'use client'

import { useEffect, useRef } from 'react'

type ShortcutDefinition = {
    keys: string
    handler: () => void
    options?: { description?: string; repeat?: boolean }
}

type ShortcutMapOptions = {
    ignoreInputs?: boolean
}

type ParsedCombo = {
    key: string
    mod: boolean
    shift: boolean
    alt: boolean
}

function parseCombo(keys: string): ParsedCombo {
    const parts = keys.toLowerCase().split('+')
    return {
        key: parts[parts.length - 1] ?? '',
        mod: parts.includes('mod'),
        shift: parts.includes('shift'),
        alt: parts.includes('alt')
    }
}

function isEditable(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function matches(combo: ParsedCombo, event: KeyboardEvent) {
    const mod = event.ctrlKey || event.metaKey
    return (
        event.key.toLowerCase() === combo.key &&
        mod === combo.mod &&
        event.shiftKey === combo.shift &&
        event.altKey === combo.alt
    )
}

/**
 * @name useShortcutMap
 * @description Binds a map of keyboard combos ("mod+shift+h", "f3", "/") to handlers on the window. `mod` is Ctrl or Cmd. Text fields are ignored unless `ignoreInputs` is false. A held key fires again unless the shortcut sets `repeat` to false.
 * @example useShortcutMap({ focus: { keys: "/", handler: () => input.current?.focus() } })
 */
export function useShortcutMap(
    shortcuts: Record<string, ShortcutDefinition>,
    options: ShortcutMapOptions = {}
) {
    const latest = useRef(shortcuts)
    const ignoreInputs = options.ignoreInputs ?? true

    useEffect(() => {
        latest.current = shortcuts
    })

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.defaultPrevented) return
            if (ignoreInputs && isEditable(event.target)) return
            for (const shortcut of Object.values(latest.current)) {
                if (!matches(parseCombo(shortcut.keys), event)) continue
                event.preventDefault()
                if (event.repeat && shortcut.options?.repeat === false) return
                shortcut.handler()
                return
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [ignoreInputs])
}
