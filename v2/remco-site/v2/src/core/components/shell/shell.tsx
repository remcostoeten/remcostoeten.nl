import Link from 'next/link'

import { MotionToggle } from './motion-toggle'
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
            <div aria-hidden='true' className='ps-edges'>
                <i />
                <i />
            </div>
            <ShellChrome />
            <VimScroll />
            <nav aria-label='Site' className='ps-bar'>
                <Link aria-label='RS/26, home' className='ps-id' href='/'>
                    RS<span>/</span>26
                </Link>
                <div className='ml-auto flex items-center gap-2 [&_svg]:size-4'>
                    <VersionToggle />
                    <MotionToggle />
                    <ThemeToggle />
                </div>
            </nav>
            <main id='main-content' tabIndex={-1} className='outline-none'>
                {children}
            </main>
        </div>
    )
}
