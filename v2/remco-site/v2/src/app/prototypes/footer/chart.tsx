import Link from 'next/link'

import { ContactLink, ResumeLink } from '@/core/components/footer/components/footer-links'
import { FooterStage } from '@/core/components/footer/components/footer-stage'
import { site } from '@/core/configs/site-config'

import type { Props } from './shared'

function CompassRose() {
    return (
        <svg
            aria-hidden='true'
            className='size-20 shrink-0 overflow-visible sm:size-28'
            fill='none'
            stroke='currentColor'
            viewBox='-56 -56 112 112'
        >
            <circle opacity='.3' r='39' />
            <circle opacity='.55' pathLength='360' r='36' strokeDasharray='1 4' strokeWidth='3' />
            <circle opacity='.4' r='33' />
            <path d='M-42 0H-54M42 0H54M0 42V54' opacity='.6' />
            {[0, 90, 180, 270].map((angle) => (
                <g key={angle} transform={`rotate(${angle})`}>
                    <path d='M5-10 20-20 10-5' opacity='.65' />
                    <path d='M6-6 20-20 10-5Z' fill='currentColor' opacity='.5' />
                    <path d='M0-41 6-6 0 0-6-6Z' />
                    <path d='M0-41V0L6-6Z' fill='currentColor' />
                </g>
            ))}
            <circle fill='var(--color-neutral-950)' r='5' />
            <circle fill='currentColor' r='1.5' />
            <text fill='currentColor' fontSize='10' stroke='none' textAnchor='middle' y='-46'>
                N
            </text>
        </svg>
    )
}

export default function Chart({ weather, summary }: Props) {
    return (
        <div className='lemmer-chart'>
            <style>{`
                .lemmer-chart {
                    --brass: color-mix(in srgb, rgb(var(--glare)) 48%, white);
                    --ink: color-mix(in srgb, var(--brass) 20%, var(--color-stone-200));
                    --rule: color-mix(in srgb, var(--brass) 32%, transparent);
                }
                .lemmer-chart .lm-space::before {
                    display: none;
                }
                .lemmer-chart .lm-in {
                    max-width: 72rem;
                    padding: 0 2rem 1rem;
                    background: linear-gradient(transparent 78%, rgb(0 0 0 / 72%));
                    mask-image: linear-gradient(to right, transparent, black 2rem, black calc(100% - 2rem), transparent);
                }
                .lemmer-chart .lm-bot {
                    display: grid;
                    grid-template-columns: 1fr 15rem 1fr;
                    align-items: center;
                    gap: 1.5rem;
                    border: 0;
                    padding: 0;
                    color: var(--brass);
                }
                .lemmer-chart .lm-links {
                    display: contents;
                }
                .lemmer-chart .lm-links > div {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    position: relative;
                    padding-top: .5rem;
                    border-top: 1px solid var(--rule);
                    font: 400 var(--text-lg)/1.5 var(--font-reckless);
                    letter-spacing: normal;
                    text-transform: none;
                }
                .lemmer-chart .lm-links :is(a, button) {
                    position: relative;
                    color: var(--ink);
                }
                .lemmer-chart .lm-links :is(a, button)::before {
                    content: '';
                    position: absolute;
                    top: -.5rem;
                    left: 50%;
                    width: .375rem;
                    height: .375rem;
                    background: var(--color-neutral-950);
                    border: 1px solid var(--brass);
                    transform: translate(-50%, -60%) rotate(45deg);
                }
                .lemmer-chart .lm-links :is(a, button):is(:hover, :focus-visible) {
                    color: var(--brass);
                }
                .lemmer-chart .lm-links :is(a, button):is(:hover, :focus-visible)::before {
                    background: currentColor;
                }
                .lemmer-chart .lm-now {
                    grid-area: 1 / 2;
                    flex-direction: column-reverse;
                    align-items: center;
                    align-self: center;
                    font-size: var(--text-xs);
                    letter-spacing: .04em;
                }
                .lemmer-chart .lm-wx {
                    color: var(--ink);
                    white-space: normal;
                }
                .lemmer-chart .lm-wx:is(:hover, :focus-visible) {
                    color: var(--brass);
                }
                .lemmer-chart :is(.lm-clock, .lm-sep) {
                    color: inherit;
                }
                @media (max-width: 64rem) {
                    .lemmer-chart .lm-bot {
                        grid-template-columns: 1fr 1fr;
                        gap: .25rem 1.5rem;
                    }
                    .lemmer-chart .lm-now {
                        grid-area: 2 / 1 / auto / -1;
                        flex-flow: row-reverse wrap;
                        justify-content: space-between;
                        font-size: var(--text-xxs);
                    }
                    .lemmer-chart .lm-links > div {
                        font-size: var(--text-base);
                        padding-top: .25rem;
                    }
                    .lemmer-chart .lm-links :is(a, button)::before {
                        top: -.25rem;
                    }
                }
                @media (max-width: 44rem) {
                    .lemmer-chart .lm-space {
                        --lm-h: 32rem;
                    }
                    .lemmer-chart .lm-in {
                        padding: 0 1rem .5rem;
                        mask-image: none;
                    }
                    .lemmer-chart .lm-bot {
                        grid-template-columns: 1fr;
                        gap: 0;
                    }
                    .lemmer-chart .lm-now {
                        grid-area: auto;
                    }
                    .lemmer-chart .lm-links > div {
                        display: grid;
                        grid-template-columns: 1fr 1fr 1.5fr 1fr;
                        text-align: center;
                    }
                    .lemmer-chart .lm-links > div + div {
                        border: 0;
                        padding: 0;
                    }
                    .lemmer-chart .lm-links > div + div > *::before {
                        display: none;
                    }
                    .lemmer-chart .lm-links :is(a, button) {
                        padding-block: .25rem;
                    }
                }
            `}</style>
            <FooterStage summary={summary} weather={weather}>
                <div className='absolute inset-x-4 top-4 flex items-center justify-center gap-2 tracking-widest whitespace-nowrap sm:gap-6'>
                    <span>52.8436° N</span>
                    <span className='w-1/12 border-t border-dashed border-(--rule)' />
                    <CompassRose />
                    <span className='w-1/12 border-t border-dashed border-(--rule)' />
                    <span>05.7106° E</span>
                </div>
                <nav aria-label='Footer' className='lm-links'>
                    <div>
                        <ContactLink />
                        <Link href='/about'>About</Link>
                        <ResumeLink />
                        <Link href='/blog'>Blog</Link>
                    </div>
                    <div>
                        <Link href='/tools'>Tools</Link>
                        <Link href='/packages'>Packages</Link>
                        <Link href='/components'>Components</Link>
                        <Link href={site.links.github}>GitHub</Link>
                    </div>
                </nav>
            </FooterStage>
        </div>
    )
}
