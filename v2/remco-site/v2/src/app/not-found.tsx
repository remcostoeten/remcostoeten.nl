import { BackLink } from '@/core/components/status/back-link'
import { Destinations } from '@/core/components/status/destinations'
import { StatusPage } from '@/core/components/status/status-page'
import { notFoundMetadata } from '@/core/seo/metadata'

export const metadata = notFoundMetadata()

export default function NotFound() {
    return (
        <StatusPage
            action={<BackLink href='/' label='Back home' />}
            crumb='Not found'
            lead='There is no page at this address.'
            meta='404'
            title='Page not found'
        >
            <Destinations />
        </StatusPage>
    )
}
