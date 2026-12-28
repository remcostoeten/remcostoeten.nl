'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { announce, toast } from '@/core/components/tools/ui/toast'

const DEFAULT_KEY = 'copied'

/**
 * @name useClipboard
 * @description Reads and writes the clipboard for every tool. `copy` marks the copied key for `resetAfterMs` so a row or button can show a check, toasts `successLabel` when given, and toasts an error when access is denied. `paste` returns the clipboard text, or null after toasting an empty clipboard or denied access.
 * @example
 * const { copy, paste, copiedKey } = useClipboard()
 * await copy(output, 'output', 'Output copied')
 * const text = await paste()
 */
export function useClipboard(resetAfterMs = 1500) {
    const [copiedKey, setCopiedKey] = useState<string | null>(null)
    const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        return () => {
            if (timeout.current) clearTimeout(timeout.current)
        }
    }, [])

    const markCopied = useCallback(
        (key: string) => {
            setCopiedKey(key)
            if (timeout.current) clearTimeout(timeout.current)
            timeout.current = setTimeout(() => setCopiedKey(null), resetAfterMs)
        },
        [resetAfterMs]
    )

    const copy = useCallback(
        async (value: string, key = DEFAULT_KEY, successLabel?: string) => {
            try {
                await navigator.clipboard.writeText(value)
                markCopied(key)
                if (successLabel) toast.success(successLabel)
                else announce('Copied')
                return true
            } catch {
                toast.error('Clipboard access was denied')
                return false
            }
        },
        [markCopied]
    )

    const paste = useCallback(async () => {
        try {
            const text = await navigator.clipboard.readText()
            if (text === '') {
                toast.info('Clipboard is empty')
                return null
            }
            return text
        } catch {
            toast.error('Clipboard access was denied')
            return null
        }
    }, [])

    return { copy, paste, copiedKey }
}
