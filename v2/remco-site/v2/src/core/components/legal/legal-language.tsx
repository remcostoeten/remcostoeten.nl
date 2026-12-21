'use client'

import { createContext, use, useEffect, useSyncExternalStore } from 'react'

export type Language = 'en' | 'nl'

type Props = {
    en: React.ReactNode
    nl: React.ReactNode
    initial?: Language
}

const STORAGE_KEY = 'legal-lang'
const listeners = new Set<() => void>()
const InitialLanguage = createContext<Language>('en')
let current: Language | null = null

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

function getLanguage(): Language {
    current ??=
        parseLanguage(new URLSearchParams(window.location.search).get('lang')) ?? readStored()
    return current ?? 'en'
}

function parseLanguage(value: string | null): Language | null {
    return value === 'en' || value === 'nl' ? value : null
}

function readStored() {
    try {
        return parseLanguage(sessionStorage.getItem(STORAGE_KEY))
    } catch {
        return null
    }
}

function storeLanguage(language: Language) {
    try {
        sessionStorage.setItem(STORAGE_KEY, language)
        return true
    } catch {
        return false
    }
}

function setLanguage(language: Language, syncUrl: boolean) {
    current = language
    storeLanguage(language)
    if (syncUrl) {
        const url = new URL(window.location.href)
        url.searchParams.set('lang', language)
        window.history.replaceState(window.history.state, '', url)
    }
    for (const listener of listeners) listener()
}

/**
 * @name LegalLanguageSwitch
 * @description EN and NL buttons that switch every legal page version on the page.
 * @example <LegalLanguageSwitch />
 */
export function LegalLanguageSwitch() {
    const initial = use(InitialLanguage)
    const language = useSyncExternalStore(subscribe, getLanguage, () => initial)

    return (
        <span aria-label='Language' className='inline-flex gap-1' role='group'>
            {(['en', 'nl'] as const).map((option) => (
                <button
                    aria-pressed={language === option}
                    className='cursor-pointer rounded-[3px] border border-(--color-border-subtle) px-2 font-mono text-[11px] leading-5 text-muted-foreground uppercase transition-colors hover:text-foreground aria-pressed:bg-(--color-button-bg) aria-pressed:text-foreground'
                    key={option}
                    onClick={() => setLanguage(option, true)}
                    type='button'
                >
                    {option}
                </button>
            ))}
        </span>
    )
}

/**
 * @name LegalVersions
 * @description Shows the English or Dutch version of a legal page, following ?lang= or the session choice. `initial` is the language the server picked from ?lang=.
 * @example <LegalVersions en={<Privacy copy={en} />} initial='nl' nl={<Privacy copy={nl} />} />
 */
export function LegalVersions({ en, nl, initial = 'en' }: Props) {
    const language = useSyncExternalStore(subscribe, getLanguage, () => initial)

    useEffect(() => {
        const fromUrl = parseLanguage(new URLSearchParams(window.location.search).get('lang'))
        const next = fromUrl ?? readStored()
        if (next) setLanguage(next, false)
    }, [])

    return (
        <InitialLanguage value={initial}>
            <div hidden={language !== 'en'} lang='en'>
                {en}
            </div>
            <div hidden={language !== 'nl'} lang='nl'>
                {nl}
            </div>
        </InitialLanguage>
    )
}
