'use client'

import { useRef, useSyncExternalStore } from 'react'

import { useShortcutMap } from '@/core/components/tools/shared/use-shortcut-map'
import { easeOutQuint } from '@/core/utils/easing'
import { noop } from '@/core/utils/noop'

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

function isDark() {
    return document.documentElement.classList.contains('dark')
}

function persistTheme(dark: boolean) {
    try {
        localStorage.setItem('theme', dark ? 'dark' : 'light')
        return true
    } catch {
        return false
    }
}

const REVEAL_MS = 400

let latest: ViewTransition | null = null
let circle: Animation | null = null

function applyTheme() {
    const dark = !isDark()
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'))
        meta.content = dark ? '#111010' : '#ffffff'
    persistTheme(dark)
    for (const listener of listeners) listener()
}

function toggleTheme(button: HTMLButtonElement) {
    const root = document.documentElement
    if (!document.startViewTransition) {
        applyTheme()
        return
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(applyTheme)
        return
    }
    const box = button.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    root.dataset.themeSwitch = ''
    circle?.cancel()
    const transition = document.startViewTransition(applyTheme)
    latest = transition
    void transition.ready.then(() => {
        circle = root.animate(
            {
                clipPath: [`circle(10px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]
            },
            {
                duration: REVEAL_MS,
                easing: easeOutQuint,
                pseudoElement: '::view-transition-new(root)'
            }
        )
    }, noop)
    void transition.finished.finally(() => {
        if (latest !== transition) return
        delete root.dataset.themeSwitch
    })
}

export function ThemeToggle() {
    const dark = useSyncExternalStore(subscribe, isDark, () => true)
    const button = useRef<HTMLButtonElement>(null)

    useShortcutMap({
        theme: {
            keys: 't',
            handler: () => {
                if (button.current) toggleTheme(button.current)
            },
            options: { repeat: false }
        }
    })

    return (
        <button
            aria-keyshortcuts='t'
            aria-label='Dark theme'
            aria-pressed={dark}
            className="group/glyph relative size-5 cursor-pointer text-muted-foreground transition-colors outline-none after:absolute after:-inset-1 after:content-[''] hover:text-foreground focus-visible:text-foreground"
            onClick={(event) => toggleTheme(event.currentTarget)}
            ref={button}
            title='Toggle theme (T)'
            type='button'
        >
            <svg
                aria-hidden='true'
                className='size-5'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeWidth='1.6'
                viewBox='0 0 24 24'
            >
                <circle cx='12' cy='12' r='4' />
                <path
                    className='origin-[12px_12px] transition-transform duration-[900ms] ease-(--ease-glyph) [transform-box:view-box] group-hover/glyph:rotate-90 group-focus-visible/glyph:rotate-90'
                    d='M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'
                />
            </svg>
        </button>
    )
}
