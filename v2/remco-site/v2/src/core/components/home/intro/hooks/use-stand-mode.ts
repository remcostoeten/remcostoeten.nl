import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react'

import type { StandWord } from '../data/stand-words'

const hoverDelay = 90

export function useStandMode() {
    const [pinned, setPinned] = useState<StandWord | null>(null)
    const [hovered, setHovered] = useState<StandWord | null>(null)
    const [focused, setFocused] = useState<StandWord | null>(null)
    const hoverTimer = useRef(0)
    const mode = hovered ?? focused ?? pinned

    function release() {
        clearTimeout(hoverTimer.current)
        setPinned(null)
        setHovered(null)
        setFocused(null)
    }

    useEffect(() => {
        function releaseOutside(event: Event) {
            if (event.target instanceof Element && event.target.closest('[data-word]')) return
            release()
        }

        function releaseOnEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') release()
        }

        document.addEventListener('click', releaseOutside)
        document.addEventListener('focusin', releaseOutside)
        document.addEventListener('keydown', releaseOnEscape)
        return () => {
            clearTimeout(hoverTimer.current)
            document.removeEventListener('click', releaseOutside)
            document.removeEventListener('focusin', releaseOutside)
            document.removeEventListener('keydown', releaseOnEscape)
        }
    }, [])

    function hoverAfter(word: StandWord | null, delay: number) {
        clearTimeout(hoverTimer.current)
        hoverTimer.current = window.setTimeout(() => setHovered(word), delay)
    }

    function wordProps(word: StandWord) {
        return {
            'data-word': word,
            'aria-pressed': pinned === word,
            'data-on': mode === word ? '' : undefined,
            onPointerEnter(event: PointerEvent) {
                if (event.pointerType === 'mouse') hoverAfter(word, mode ? 0 : hoverDelay)
            },
            onPointerLeave(event: PointerEvent) {
                if (event.pointerType === 'mouse') hoverAfter(null, hoverDelay)
            },
            onFocus(event: FocusEvent<HTMLElement>) {
                if (!event.currentTarget.matches(':focus-visible')) return
                setPinned(null)
                setFocused(word)
            },
            onBlur() {
                setFocused((current) => (current === word ? null : current))
            },
            onClick() {
                if (pinned === word) {
                    release()
                    return
                }
                clearTimeout(hoverTimer.current)
                setPinned(word)
                setHovered(null)
                setFocused(null)
            }
        }
    }

    return { mode, wordProps }
}
