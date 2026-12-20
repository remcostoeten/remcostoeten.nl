import {
    BackupsIllustration,
    BookmarksIllustration,
    CartIllustration,
    DomainsIllustration,
    IntegrationsIllustration,
    InvoicesIllustration,
    MembersIllustration,
    PhotosIllustration,
    PlacesIllustration,
    RecordingsIllustration
} from '@/core/components/packages/empty-state/scene-illustrations'
import type { EmptyState } from '@/core/components/packages/empty-state/types'

import { firstGpuiState } from './first-gpui-state'

export const gpuiStates: readonly EmptyState[] = [
    firstGpuiState,
    {
        name: 'Cart',
        title: 'Your cart is empty',
        description: 'Items you add stay here for 30 days.',
        Illustration: CartIllustration
    },
    {
        name: 'Places',
        title: 'No places saved',
        description: 'Search for an address, or drop a pin on the map.',
        Illustration: PlacesIllustration
    },
    {
        name: 'Members',
        title: 'No one else here yet',
        description: 'Invite people to work on this project with you.',
        Illustration: MembersIllustration
    },
    {
        name: 'Photos',
        title: 'No photos yet',
        description: 'Add photos, or drop them anywhere on this page.',
        Illustration: PhotosIllustration
    },
    {
        name: 'Domains',
        title: 'No domains added',
        description: 'Add a domain you own and point its DNS here.',
        Illustration: DomainsIllustration
    },
    {
        name: 'Recordings',
        title: 'No recordings yet',
        description: 'Record a call and its transcript appears here.',
        Illustration: RecordingsIllustration
    },
    {
        name: 'Invoices',
        title: 'No invoices yet',
        description: 'Your first invoice appears here after the trial ends.',
        Illustration: InvoicesIllustration
    },
    {
        name: 'Integrations',
        title: 'Nothing connected',
        description: 'Connect a tool to bring its data into this workspace.',
        Illustration: IntegrationsIllustration
    },
    {
        name: 'Bookmarks',
        title: 'Nothing saved',
        description: 'Bookmark a page and it waits for you here.',
        Illustration: BookmarksIllustration
    },
    {
        name: 'Backups',
        title: 'No backups yet',
        description: 'Run one now, or set a schedule to run them every night.',
        Illustration: BackupsIllustration
    }
]
