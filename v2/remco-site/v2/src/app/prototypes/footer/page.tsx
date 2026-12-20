import type { Metadata } from 'next'
import { Suspense } from 'react'

import { describeWeather } from '@/core/components/footer/scene/lemmer-weather'
import { Activity } from '@/core/components/home/activity/components/activity'
import { getLemmerWeather } from '@/core/services/weather'

import { FooterPicker } from './footer-picker'
import { Panorama } from './panorama'

export const metadata: Metadata = {
    title: 'Footer studies',
    robots: { index: false, follow: false }
}

type Props = {
    searchParams: Promise<{ v?: string; scene?: string }>
}

async function Picked({ searchParams }: Props) {
    const [{ v, scene }, weather] = await Promise.all([searchParams, getLemmerWeather()])
    const summary = weather && describeWeather(weather)
    const activity = (
        <div className='mx-auto w-full max-w-2xl border-x border-(--color-border-subtle)'>
            <Activity />
        </div>
    )
    if (scene === undefined && v === undefined) {
        return (
            <div className='flex min-h-dvh flex-col justify-end'>
                {activity}
                <Panorama weather={weather} summary={summary} />
            </div>
        )
    }
    return (
        <FooterPicker
            scenery={scene !== undefined}
            requested={Number(scene ?? v)}
            weather={weather}
            summary={summary}
        >
            {activity}
        </FooterPicker>
    )
}

export default function Page({ searchParams }: Props) {
    return (
        <div className='footer-studies'>
            <style>{`
                .ps-col:has(.footer-studies) { max-width: none; border: 0; }
                .ps-col:has(.footer-studies) > :is(.ps-bar, .ps-rail, .ps-cursor),
                .ps-col:has(.footer-studies) ~ .lm-space,
                .ps-col:has(.footer-studies)::before,
                .ps-col:has(.footer-studies)::after { display: none; }
            `}</style>
            <Suspense>
                <Picked searchParams={searchParams} />
            </Suspense>
        </div>
    )
}
