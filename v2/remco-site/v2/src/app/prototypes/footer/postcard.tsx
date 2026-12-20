import Link from 'next/link'

import { ContactLink, ResumeLink } from '@/core/components/footer/components/footer-links'
import { FooterStage } from '@/core/components/footer/components/footer-stage'
import { cn } from '@/core/utils/cn'

import type { Props } from './shared'

function Postmark() {
    return (
        <svg
            aria-hidden='true'
            className='absolute top-4 right-4 w-28 -rotate-6 text-stone-200 opacity-80 sm:top-8 sm:right-8 sm:w-40'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 160 100'
        >
            <circle cx='111' cy='50' r='46' strokeWidth='2' />
            <circle cx='111' cy='50' r='42' />
            <circle cx='111' cy='50' r='28' />
            <g
                fill='currentColor'
                fontSize='10'
                letterSpacing='2'
                stroke='none'
                textAnchor='middle'
            >
                <path d='M77 50a34 34 0 0 1 68 0' fill='none' id='postcard-town' />
                <text>
                    <textPath href='#postcard-town' startOffset='50%'>
                        LEMMER
                    </textPath>
                </text>
                <path d='M71 50a40 40 0 0 0 80 0' fill='none' id='postcard-country' />
                <text>
                    <textPath href='#postcard-country' startOffset='50%'>
                        NEDERLAND
                    </textPath>
                </text>
                <path d='M112 30v28H95zm3 8 11 20h-11zM92 60h38l-6 6H98z' />
            </g>
            {[36, 44, 52, 60].map((y) => (
                <path d={`M2 ${y}q11 -6 22 0t22 0t22 0t22 0`} key={y} strokeWidth='1.5' />
            ))}
        </svg>
    )
}

export default function Postcard({ weather, summary }: Props) {
    return (
        <div
            className={cn(
                'lm-postcard mx-auto my-8 w-[94%] max-w-6xl bg-stone-200 p-2 shadow-2xl sm:p-4'
            )}
        >
            <style>{`
                .lm-postcard .lm-space {
                    --lm-h: clamp(320px, 36vw, 440px);
                    height: auto;
                    padding-bottom: 108px;
                    clip-path: none;
                }
                .lm-postcard .lm-space::before, .lm-postcard .lm-fade { display: none }
                .lm-postcard .lm-foot {
                    position: relative;
                    overflow: visible;
                    contain: layout style;
                    color-scheme: light;
                }
                .lm-postcard .lm-foot canvas {
                    display: block;
                }
                .lm-postcard .lm-in {
                    inset: 0 0 auto;
                    padding: var(--lm-h) 0 0;
                    max-width: none;
                    transform: none !important;
                }
                .lm-postcard .lm-bot {
                    display: grid;
                    grid-template-columns: auto 1fr auto;
                    align-items: center;
                    gap: 24px;
                    padding: 24px 12px 8px;
                    border: 0;
                    color: var(--color-stone-800);
                }
                .lm-postcard .lm-links {
                    display: grid;
                    grid-template-columns: repeat(4, max-content);
                    justify-content: space-evenly;
                    gap: 0 12px;
                    text-align: left;
                }
                .lm-postcard .lm-links button { text-align: left }
                .lm-postcard .lm-now { align-self: center }
                .lm-postcard :is(.lm-clock, .lm-sep, .lm-bot a, .lm-bot button) { color: inherit }
                .lm-postcard .lm-bot :is(a, button):is(:hover, :focus-visible) {
                    color: var(--color-orange-800);
                    text-decoration: underline;
                    text-underline-offset: 4px;
                }
                @media (max-width: 860px) {
                    .lm-postcard .lm-space { padding-bottom: 173px }
                    .lm-postcard .lm-bot {
                        grid-template-columns: 1fr auto;
                        gap: 12px;
                        padding: 16px 8px 4px;
                    }
                    .lm-postcard .lm-links {
                        grid-area: 2 / 1 / 3 / -1;
                        justify-content: space-between;
                        padding-top: 8px;
                        border-top: 1px solid var(--color-stone-400);
                    }
                }
                @media (max-width: 400px) {
                    .lm-postcard .lm-space { padding-bottom: 228px }
                    .lm-postcard .lm-links { grid-template-columns: repeat(3, max-content) }
                    .lm-postcard .lm-now { white-space: normal; text-align: right; min-width: 0 }
                    .lm-postcard .lm-wx { text-align: right }
                }
            `}</style>
            <FooterStage summary={summary} weather={weather}>
                <Postmark />
                <p className='font-serif text-4xl leading-none tracking-tight normal-case sm:text-5xl'>
                    <span className='block text-lg tracking-normal italic'>Greetings from</span>
                    Lemmer
                </p>
                <nav aria-label='Footer links' className='lm-links'>
                    <ContactLink />
                    <ResumeLink />
                    <Link href='/about'>About</Link>
                    <Link href='/blog'>Blog</Link>
                    <Link href='/packages'>Packages</Link>
                    <Link href='/components'>Components</Link>
                    <Link href='/tools'>Tools</Link>
                    <Link href='https://github.com/remcostoeten'>GitHub</Link>
                </nav>
            </FooterStage>
        </div>
    )
}
