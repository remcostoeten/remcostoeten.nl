import Link from 'next/link'

import { getLemmerWeather } from '@/core/services/weather'

import { describeWeather } from '../scene/lemmer-weather'
import { ContactLink, ResumeLink } from './footer-links'
import { FooterStage } from './footer-stage'

import '../styles/footer.css'

const pages = [
    { href: '/about', label: 'About' },
    { href: '/blog', label: 'Blog' },
    { href: '/packages', label: 'Packages' },
    { href: '/components', label: 'Components' },
    { href: '/tools', label: 'Tools' },
    { href: 'https://github.com/remcostoeten', label: 'GitHub' }
]

export async function Footer() {
    const weather = await getLemmerWeather()

    return (
        <FooterStage summary={weather && describeWeather(weather)} weather={weather}>
            <span className='lm-links'>
                <ContactLink />
                <ResumeLink />
                {pages.map((page) => (
                    <Link href={page.href} key={page.href}>
                        {page.label}
                    </Link>
                ))}
            </span>
        </FooterStage>
    )
}
