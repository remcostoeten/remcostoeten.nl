import Link from 'next/link'

import { ShellChrome } from './shell-chrome'
import { ThemeToggle } from './theme-toggle'
import { VersionToggle } from './version-toggle'
import { VimScroll } from './vim-scroll'

import './shell.css'

type Props = {
    children: React.ReactNode
}

export function Shell({ children }: Props) {
    return (
        <div className='ps-col'>
            <ShellChrome />
            <VimScroll />
            <nav aria-label='Site' className='ps-bar'>
                <Link aria-label='RS/26, home' className='ps-id' href='/'>
                    RS<span>/</span>26
                </Link>
                <div className='ml-auto flex items-center gap-2 [&_svg]:size-4'>
                    <VersionToggle />
                    <ThemeToggle />
                    <a
                        aria-label='UI resources'
                        className="group/glyph relative text-muted-foreground transition-colors outline-none after:absolute after:-inset-1 after:content-[''] hover:text-foreground focus-visible:text-foreground"
                        href='/#resources'
                        title='UI resources'
                    >
                        <svg
                            aria-hidden='true'
                            className='size-5 overflow-visible'
                            fill='none'
                            stroke='currentColor'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            strokeWidth='1.6'
                            viewBox='0 0 24 24'
                        >
                            <path d='M12 3a9 9 0 1 0 9 9c0-1.7-1.3-2-2.5-2H16a2 2 0 0 1-2-2V6.5C14 4.3 13.7 3 12 3Z' />
                            <circle
                                className='group-hover/glyph:animate-[glyph-hop_0.6s_cubic-bezier(0.45,0,0.15,1)]'
                                cx='8'
                                cy='10'
                                r='1'
                            />
                            <circle
                                className='group-hover/glyph:animate-[glyph-hop_0.6s_cubic-bezier(0.45,0,0.15,1)_90ms]'
                                cx='9'
                                cy='15'
                                r='1'
                            />
                            <circle
                                className='group-hover/glyph:animate-[glyph-hop_0.6s_cubic-bezier(0.45,0,0.15,1)_180ms]'
                                cx='14'
                                cy='16'
                                r='1'
                            />
                        </svg>
                    </a>
                </div>
            </nav>
            <main id='main-content' tabIndex={-1} className='outline-none'>
                {children}
            </main>
        </div>
    )
}
