'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

type SetValue<T> = (value: T | ((previous: T) => T)) => void

function writeStored<T>(key: string, value: T) {
    try {
        window.localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
        console.warn(`Could not write localStorage key "${key}"`, error)
    }
}

function isPlainObject<T>(value: T): value is T & object {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function mergeStored<T>(initialValue: T, stored: T): T {
    if (isPlainObject(initialValue) && isPlainObject(stored)) return { ...initialValue, ...stored }
    return stored
}

/**
 * @name useLocalStorage
 * @description SSR-safe persisted state. Reads from localStorage after mount and writes synchronously on every update. Stored objects are merged over `initialValue` so new fields get their defaults, and a stored value that fails `isValid` falls back to `initialValue`. With `writeDelayMs` the write is debounced and flushed on unmount and pagehide. The third tuple member reports hydration so consumers can avoid flashing default state.
 * @example
 * const [options, setOptions, hydrated] = useLocalStorage('tool:options', DEFAULTS, (value) =>
 *     QUALITIES.includes(value.quality)
 * )
 */
export function useLocalStorage<T>(
    key: string,
    initialValue: T,
    isValid?: (value: T) => boolean,
    writeDelayMs = 0
): [T, SetValue<T>, boolean] {
    const [value, setValue] = useState<T>(initialValue)
    const [hydrated, setHydrated] = useState(false)
    const pendingRef = useRef<{ value: T } | null>(null)
    const timerRef = useRef(0)

    const flush = useCallback(() => {
        window.clearTimeout(timerRef.current)
        const pending = pendingRef.current
        pendingRef.current = null
        if (pending) writeStored(key, pending.value)
    }, [key])

    useEffect(() => {
        window.addEventListener('pagehide', flush)
        return () => {
            window.removeEventListener('pagehide', flush)
            flush()
        }
    }, [flush])

    useEffect(() => {
        try {
            const stored = window.localStorage.getItem(key)
            if (stored !== null) {
                const merged = mergeStored(initialValue, JSON.parse(stored) as T)
                if (!isValid || isValid(merged)) setValue(merged)
            }
        } catch (error) {
            console.warn(`Could not read localStorage key "${key}"`, error)
        }
        setHydrated(true)
    }, [key])

    const set = useCallback<SetValue<T>>(
        (update) => {
            setValue((previous) => {
                const next =
                    typeof update === 'function' ? (update as (p: T) => T)(previous) : update
                if (writeDelayMs <= 0) {
                    writeStored(key, next)
                    return next
                }
                pendingRef.current = { value: next }
                window.clearTimeout(timerRef.current)
                timerRef.current = window.setTimeout(flush, writeDelayMs)
                return next
            })
        },
        [key, writeDelayMs, flush]
    )

    return [value, set, hydrated]
}
