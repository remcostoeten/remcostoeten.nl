import { Angler } from '@/core/components/status/angler/angler'
import { LighthouseFooter } from '@/core/components/status/lighthouse-footer'
import { NotFoundHero } from '@/core/components/status/not-found-hero'
import { notFoundMetadata } from '@/core/seo/metadata'

export const metadata = notFoundMetadata()

export default function NotFound() {
    return (
        <div className='flex min-h-[calc(100dvh-40px)] flex-col'>
            <NotFoundHero art={<Angler />} />
            <LighthouseFooter />
        </div>
    )
}
