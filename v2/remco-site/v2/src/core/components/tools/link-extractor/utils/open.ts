import { toHref } from './links'

type OpenReport = {
    opened: string[]
    blocked: number
}

/**
 * @name openUrls
 * @description Opens every url in a new tab. Stays synchronous on purpose, a `setTimeout` between calls loses the user gesture and every tab after the first is blocked.
 * @example openUrls(urls)
 */
export function openUrls(urls: readonly string[]): OpenReport {
    const opened: string[] = []
    let blocked = 0

    for (const url of urls) {
        const tab = window.open(toHref(url), '_blank')
        if (tab === null) {
            blocked += 1
            continue
        }
        tab.opener = null
        opened.push(url)
    }

    return { opened, blocked }
}
