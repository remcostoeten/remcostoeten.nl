import Link from 'next/link'

import { ContactLink, ResumeLink } from '@/core/components/footer/components/footer-links'
import { FooterStage } from '@/core/components/footer/components/footer-stage'

import type { Props } from './shared'

export default function Signoff({ weather, summary }: Props) {
    return (
        <div className='lm-signoff'>
            <style>{`
                .lm-signoff .lm-in {
                    max-width: 88rem;
                    padding: 32px clamp(24px, 6vw, 88px) 28px;
                }
                .lm-signoff .lm-fade {
                    inset: 0;
                    height: auto;
                    background:
                        linear-gradient(to top, rgb(17 16 16 / 88%), transparent 58%),
                        linear-gradient(to right, rgb(17 16 16 / 70%), rgb(17 16 16 / 22%) 72%);
                }
                .lm-signoff .lm-bot {
                    display: grid;
                    width: 100%;
                    grid-template-columns: minmax(0, 1fr) auto;
                    grid-template-rows: auto auto;
                    align-items: end;
                    gap: 40px 24px;
                    padding: 0;
                    border: 0;
                    color: rgb(255 255 255 / 62%);
                }
                .lm-signoff .signoff-lead {
                    grid-column: 1 / -1;
                }
                .lm-signoff .signoff-byline {
                    margin: 0 0 18px 4px;
                    color: rgb(255 255 255 / 72%);
                    font: 400 10px/1.4 var(--font-jetbrains-mono, ui-monospace, monospace);
                    letter-spacing: .14em;
                    text-transform: uppercase;
                }
                .lm-signoff .signoff-title {
                    max-width: 1050px;
                    margin: 0;
                    color: #f2eee7;
                    font: 400 clamp(4.5rem, 11vw, 9rem)/.82 var(--font-reckless, Georgia, serif);
                    letter-spacing: -.065em;
                    text-wrap: balance;
                }
                .lm-signoff .signoff-title em {
                    color: #d7b88a;
                    font-weight: 400;
                }
                .lm-signoff .lm-links {
                    grid-column: 1;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 2px 22px;
                    max-width: 700px;
                }
                .lm-signoff .lm-links > * {
                    padding-block: 6px;
                    color: rgb(255 255 255 / 72%);
                    font-size: 10px;
                    letter-spacing: .08em;
                }
                .lm-signoff .lm-links > :is(:hover, :focus-visible) {
                    color: #f2eee7;
                }
                .lm-signoff .lm-now {
                    grid-column: 2;
                    grid-row: 2;
                    align-self: end;
                    color: rgb(255 255 255 / 62%);
                }
                .lm-signoff .lm-wx,
                .lm-signoff .lm-clock,
                .lm-signoff .lm-sep {
                    color: inherit;
                }
                @media (max-width: 640px) {
                    .lm-signoff .lm-space { --lm-h: 34rem; }
                    .lm-signoff .lm-in {
                        padding: 28px 20px 20px;
                    }
                    .lm-signoff .lm-bot {
                        grid-template-columns: minmax(0, 1fr);
                        gap: 28px;
                    }
                    .lm-signoff .signoff-lead,
                    .lm-signoff .lm-links,
                    .lm-signoff .lm-now {
                        grid-column: 1;
                    }
                    .lm-signoff .signoff-title {
                        font-size: clamp(4rem, 17vw, 6.75rem);
                    }
                    .lm-signoff .lm-links {
                        gap: 0 18px;
                    }
                    .lm-signoff .lm-now {
                        grid-row: auto;
                        flex-flow: row wrap;
                        justify-content: space-between;
                        align-items: center;
                        width: 100%;
                        padding-top: 12px;
                        border-top: 1px solid rgb(255 255 255 / 16%);
                    }
                }
            `}</style>
            <FooterStage summary={summary} weather={weather}>
                <div className='signoff-lead'>
                    <p className='signoff-byline'>Remco Stoeten · Lemmer, Friesland</p>
                    <h2 className='signoff-title'>
                        Until next <em>time.</em>
                    </h2>
                </div>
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
