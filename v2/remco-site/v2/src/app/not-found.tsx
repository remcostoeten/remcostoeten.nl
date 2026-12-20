import { Destinations } from '@/core/components/status/destinations'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { notFoundMetadata } from '@/core/seo/metadata'

export const metadata = notFoundMetadata()

export default function NotFound() {
    return (
        <>
            <PageHeader
                lead='There is no page at this address. It may have moved, or the link has a typo.'
                meta='404'
                title='Page not found'
                trail={[{ href: '/404', label: 'Not found' }]}
            />
            <SectionBand />
            <Destinations />
        </>
    )
}
