'use client'

import { useCallback, useEffect, useState } from 'react'

type SetValue<T> = (value: T | ((previous: T) => T)) => void

/**
 * @name useLocalStorage
 * @description SSR-safe persisted state. Reads from localStorage after mount and writes synchronously on every update. The third tuple member reports hydration so consumers can avoid flashing default state.
 * @example useLocalStorage(key, initialValue)
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, SetValue<T>, boolean] {
    const [value, setValue] = useState<T>(initialValue)
    const [hydrated, setHydrated] = useState(false)

    useEffect(() => {
        try {
            const stored = window.localStorage.getItem(key)
            if (stored !== null) setValue(JSON.parse(stored) as T)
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
                try {
                    window.localStorage.setItem(key, JSON.stringify(next))
                } catch (error) {
                    console.warn(`Could not write localStorage key "${key}"`, error)
                }
                return next
            })
        },
        [key]
    )

    return [value, set, hydrated]
}
