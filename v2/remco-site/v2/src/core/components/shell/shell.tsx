import Link from 'next/link'

import { ShellChrome } from './shell-chrome'
import { ThemeToggle } from './theme-toggle'
import { VersionToggle } from './version-toggle'
import { VimScroll } from './vim-scroll'

import './shell.css'

const edgeScript = `(function(){var c=document.currentScript.parentElement;function s(){c.style.setProperty('--edge-travel',document.documentElement.scrollHeight-180+'px')}s();new ResizeObserver(s).observe(document.documentElement)})()`

type Props = {
    children: React.ReactNode
}

export function Shell({ children }: Props) {
    return (
        <div className='ps-col' suppressHydrationWarning>
            <script dangerouslySetInnerHTML={{ __html: edgeScript }} />
            <ShellChrome />
            <VimScroll />
            <nav aria-label='Site' className='ps-bar'>
                <Link aria-label='RS/26, home' className='ps-id' href='/'>
                    RS<span>/</span>26
                </Link>
                <div className='ml-auto flex items-center gap-2 [&_svg]:size-4'>
                    <VersionToggle />
                    <ThemeToggle />
                </div>
            </nav>
            <main id='main-content' tabIndex={-1} className='outline-none'>
                {children}
            </main>
        </div>
    )
}
