'use client'

import { useEffect } from 'react'

type Props = {
    error: unknown
    retry: () => void
}

const styles = `
body { display: grid; min-height: 100dvh; margin: 0; padding: 0 24px; place-items: center; background: #111010; color: #fafafa; font: 14px/24px ui-sans-serif, system-ui, sans-serif; -webkit-font-smoothing: antialiased }
main { display: flex; max-width: 24rem; flex-direction: column; gap: 16px }
main p { margin: 0; color: #a1a1a1 }
main .kind { font: 11px/16px ui-monospace, monospace }
main h1 { margin: 0; font: 300 28px/36px ui-serif, Georgia, serif }
main div { display: flex; gap: 8px }
main :is(a, button) { display: flex; box-sizing: border-box; height: 32px; align-items: center; padding: 0 12px; border: 1px solid #2b2b2b; border-radius: 4px; outline: none; background: #1e1e1e; color: inherit; cursor: pointer; font: 500 12px/16px ui-sans-serif, system-ui, sans-serif; text-decoration: none; transition: background-color 200ms ease, border-color 200ms ease }
main :is(a, button):is(:hover, :focus-visible) { border-color: #6b6b6b; background: #252525 }
`

export default function GlobalError({ error, retry }: Props) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <html lang='en' style={{ colorScheme: 'dark' }}>
            <body>
                <title>Something went wrong | Remco Stoeten</title>
                <style>{styles}</style>
                <main>
                    <p className='kind'>Error</p>
                    <h1>Something went wrong</h1>
                    <p>The site failed to load. Try again, or reload the page in a minute.</p>
                    <div>
                        <button onClick={() => retry()} type='button'>
                            Try again
                        </button>
                        <a href='/'>Go home</a>
                    </div>
                </main>
            </body>
        </html>
    )
}
