import { Suspense } from 'react'

import { LegalDocument, type LegalCopy } from './legal-document'
import { LegalVersions, type Language } from './legal-language'

export type LegalSearchParams = Promise<{ lang?: string | string[] }>

type Props = {
    en: LegalCopy
    nl: LegalCopy
    searchParams: LegalSearchParams
}

/**
 * @name readLegalLanguage
 * @description Reads the language a legal page was requested in from its ?lang= search param. Anything other than nl is English.
 * @example const language = await readLegalLanguage(searchParams);
 */
export async function readLegalLanguage(searchParams: LegalSearchParams): Promise<Language> {
    const { lang } = await searchParams
    return lang === 'nl' ? 'nl' : 'en'
}

async function Localized({ en, nl, searchParams }: Props) {
    const initial = await readLegalLanguage(searchParams)
    return (
        <LegalVersions
            en={<LegalDocument copy={en} />}
            initial={initial}
            nl={<LegalDocument copy={nl} />}
        />
    )
}

/**
 * @name LegalPage
 * @description Renders a legal page in English and Dutch, showing the language from ?lang= in the server HTML. The static shell holds the English version until the search param is read.
 * @example <LegalPage en={en} nl={nl} searchParams={searchParams} />
 */
export function LegalPage({ en, nl, searchParams }: Props) {
    return (
        <Suspense
            fallback={
                <LegalVersions en={<LegalDocument copy={en} />} nl={<LegalDocument copy={nl} />} />
            }
        >
            <Localized en={en} nl={nl} searchParams={searchParams} />
        </Suspense>
    )
}
