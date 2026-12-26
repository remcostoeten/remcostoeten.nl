import Link from 'next/link'

import { ContactLink, ResumeLink } from '@/core/components/footer/components/footer-links'
import { FooterNav } from '@/core/components/footer/components/footer-nav'
import { FooterStage } from '@/core/components/footer/components/footer-stage'

import { LandscapeStage } from './interactive-stage'
import type { Landscape } from './lemmer-scenes'
import type { Props } from './shared'

export default function Rail({
    weather,
    summary,
    scene
}: Props & { scene?: Landscape | 'linocut' }) {
    if (scene === 'linocut') {
        return (
            <FooterStage linocut weather={weather} summary={summary}>
                <FooterNav className='lm-links' />
            </FooterStage>
        )
    }

    const links = (
        <nav aria-label='Footer' className='lm-links'>
            <ContactLink />
            <ResumeLink />
            <Link href='/about'>About</Link>
            <Link href='/blog'>Blog</Link>
            <Link href='/packages'>Packages</Link>
            <Link href='/components'>Components</Link>
            <Link href='/tools'>Tools</Link>
            <Link href='https://github.com/remcostoeten'>GitHub</Link>
        </nav>
    )
    return (
        <div className='lemmer-rail'>
            <style>{`
                .lemmer-rail .lm-pan { height: 100%; overflow-x: auto; scrollbar-width: none }
                .lemmer-rail .lm-shore { position: relative; height: 100% }
                .lemmer-rail [data-panorama] .lm-shore { min-width: 820px }
                .lemmer-rail [data-panorama] canvas { touch-action: pan-x pan-y }
                .lemmer-rail [data-panorama] .lm-action[data-scene='gemaal'] { left: 18.5% }
                .lemmer-rail [data-panorama] .lm-action[data-scene='beacon'] { left: 49% }
                .lemmer-rail [data-panorama] .lm-action[data-scene='sluis'] { left: 79% }
                .lemmer-rail [data-panorama] .lm-action[data-scene]::before { width: min(29vw, calc(var(--lm-h) * .78)) }
                .lemmer-rail [data-panorama] .lm-action[data-scene='beacon']::before { width: 110px }
                .lemmer-rail [data-panorama] .lm-action { width: 44px; justify-content: center; }
                .lemmer-rail [data-panorama] .lm-caption {
                    position: absolute;
                    top: 90%;
                    padding: 3px 6px;
                    background: var(--color-page-bg);
                    border-radius: 4px;
                }
                @media (hover: hover) and (pointer: fine) {
                    .lemmer-rail [data-panorama] .lm-action:not(:is(:hover, :focus-visible)) .lm-caption { opacity: 0 }
                }
                .lemmer-rail .lm-action {
                    position: absolute;
                    top: 61%;
                    left: 50%;
                    transform: translateX(-50%);
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    min-height: 36px;
                    color: #cbc6bd;
                    font: 400 11px/1.2 var(--font-jetbrains_mono);
                    white-space: nowrap;
                    cursor: pointer;
                    text-shadow: 0 1px 4px #111010;
                }
                .lemmer-rail .lm-action::before {
                    content: '';
                    position: absolute;
                    bottom: 100%;
                    left: 50%;
                    transform: translateX(-50%);
                    width: min(86vw, calc(var(--lm-h) * .83));
                    height: calc(var(--lm-h) * .32);
                }
                .lemmer-rail .lm-action[data-scene='beacon'] { left: 39% }
                .lemmer-rail .lm-action[data-scene='beacon']::before {
                    width: calc(var(--lm-h) * .22);
                    height: calc(var(--lm-h) * .43);
                }
                .lemmer-rail .lm-action[data-scene='gemaal'] { left: 47% }
                .lemmer-rail .lm-action[data-scene='gemaal']::before { height: calc(var(--lm-h) * .49) }
                .lemmer-rail .lm-action > span:first-child {
                    border: 1px solid currentColor;
                    border-radius: 50%;
                    display: grid;
                    place-items: center;
                    width: 15px;
                    height: 15px;
                }
                .lemmer-rail .lm-action:is(:hover, :focus-visible) {
                    color: white;
                    outline: none;
                }
                .lemmer-rail .lm-action:is(:hover, :focus-visible) > span:first-child {
                    color: #111010;
                    background: white;
                }
                .lemmer-rail .lm-in {
                    max-width: 64rem;
                    padding-bottom: 1rem;
                }
                .lemmer-rail .lm-bot {
                    position: relative;
                    align-items: center;
                    border-color: rgb(255 255 255 / 24%);
                    color: var(--color-neutral-400);
                    background: linear-gradient(transparent, rgb(0 0 0 / 60%));
                }
                .lemmer-rail .lm-bot::before {
                    content: '';
                    position: absolute;
                    inset: 0 0 auto;
                    height: 8px;
                    background:
                        repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 64px),
                        repeating-linear-gradient(90deg, currentColor 0 1px, transparent 1px 8px)
                            top / 100% 3px no-repeat;
                    opacity: .5;
                }
                .lemmer-rail .lm-links {
                    flex: 1;
                    gap: 0 1rem;
                    justify-content: space-between;
                    margin-right: 1rem;
                }
                .lemmer-rail .lm-links > * {
                    position: relative;
                    color: var(--color-neutral-300);
                    padding-block: 12px;
                }
                .lemmer-rail .lm-links > :is(:hover, :focus-visible) {
                    color: var(--color-brand-400);
                }
                .lemmer-rail .lm-links > :is(:hover, :focus-visible)::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 50%;
                    border: 4px solid transparent;
                    border-top-color: currentColor;
                }
                .lemmer-rail .lm-now {
                    align-self: center;
                }
                .lemmer-rail .lm-wx {
                    padding-block: 4px;
                    color: var(--color-neutral-400);
                }
                .lemmer-rail .lm-wx:is(:hover, :focus-visible) {
                    color: white;
                }
                .lemmer-rail .lm-clock {
                    color: var(--color-neutral-300);
                }
                @media (max-width: 52rem) {
                    .lemmer-rail .lm-space:has(.lm-action) { --lm-h: 34rem }
                    .lemmer-rail .lm-bot {
                        flex-direction: column;
                        align-items: stretch;
                        gap: 0;
                    }
                    .lemmer-rail .lm-links {
                        display: grid;
                        grid-template-columns: repeat(4, auto);
                        margin: 0;
                        column-gap: 4px;
                    }
                    .lemmer-rail .lm-now {
                        align-self: stretch;
                        flex-flow: row wrap;
                        justify-content: space-between;
                        align-items: center;
                        border-top: 1px solid rgb(255 255 255 / 16%);
                        padding-top: 4px;
                    }
                }
                @media (max-width: 22rem) {
                    .lemmer-rail .lm-links {
                        grid-template-columns: repeat(3, auto);
                    }
                }
            `}</style>
            {scene ? (
                <LandscapeStage scene={scene} summary={summary} weather={weather}>
                    {links}
                </LandscapeStage>
            ) : (
                <FooterStage summary={summary} weather={weather}>
                    {links}
                </FooterStage>
            )}
        </div>
    )
}
