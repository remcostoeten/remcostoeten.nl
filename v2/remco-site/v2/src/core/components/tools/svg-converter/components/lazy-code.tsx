'use client'

import { useEffect, useState } from 'react'

import type { HighlighterCore } from 'shiki/core'

let highlighter: Promise<HighlighterCore> | null = null

async function createHighlighter() {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript')
    ])
    return createHighlighterCore({
        themes: [import('shiki/dist/themes/github-dark.mjs')],
        langs: [import('shiki/dist/langs/tsx.mjs')],
        engine: createJavaScriptRegexEngine()
    })
}

function loadHighlighter() {
    if (!highlighter) {
        highlighter = createHighlighter()
        highlighter.catch(() => {
            highlighter = null
        })
    }
    return highlighter
}

type Props = {
    code: string
}

export function LazyCode({ code }: Props) {
    const [html, setHtml] = useState<string | null>(null)

    useEffect(() => {
        let cancelled = false
        loadHighlighter()
            .then((instance) => {
                if (cancelled) return
                setHtml(
                    instance.codeToHtml(code, {
                        lang: 'tsx',
                        theme: 'github-dark'
                    })
                )
            })
            .catch(() => {
                if (!cancelled) setHtml(null)
            })
        return () => {
            cancelled = true
        }
    }, [code])

    if (html === null) {
        return (
            <pre className='min-h-full bg-[#111] p-4 font-mono text-[11px] leading-5 text-neutral-200'>
                {code}
            </pre>
        )
    }

    return (
        <div
            className='min-h-full bg-[#111] font-mono text-[11px] leading-5 [&_pre]:min-h-full [&_pre]:!bg-[#111] [&_pre]:p-4'
            dangerouslySetInnerHTML={{ __html: html }}
        />
    )
}
