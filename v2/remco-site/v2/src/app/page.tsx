import type { Metadata } from 'next'

import { Activity } from '@/core/components/home/activity/components/activity'
import { Experience } from '@/core/components/home/experience/components/experience'
import { Intro } from '@/core/components/home/intro/components/intro'
import { Projects } from '@/core/components/home/projects/components/projects'
import { Resources } from '@/core/components/home/resources/components/resources'
import { Stack } from '@/core/components/home/stack/components/stack'
import { SectionBand } from '@/core/components/ui/section-band'
import { site } from '@/core/configs/site-config'
import { personJsonLd } from '@/core/seo/structured-data'

export const metadata: Metadata = {
    alternates: {
        canonical: '/'
    },
    openGraph: {
        type: 'profile',
        locale: 'en_US',
        siteName: site.name,
        title: site.title,
        description: site.description,
        url: '/'
    }
}

export default function Home() {
    return (
        <>
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{ __html: personJsonLd() }}
            />
            <Intro />
            <SectionBand />
            <Stack />
            <SectionBand />
            <Experience />
            <SectionBand />
            <Projects />
            <SectionBand />
            <Resources />
            <SectionBand />
            <Activity />
        </>
    )
}
