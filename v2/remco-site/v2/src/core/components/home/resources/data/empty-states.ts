import {
    ChimesIllustration,
    FlipBoardIllustration,
    LockIllustration
} from '@/core/components/packages/empty-state/motion-illustrations'
import {
    BackupsIllustration,
    PhotosIllustration,
    PlacesIllustration,
    RecordingsIllustration
} from '@/core/components/packages/empty-state/scene-illustrations'
import type { EmptyState } from '@/core/components/packages/empty-state/types'

import { firstEmptyState } from './first-empty-state'

export const emptyStates: readonly EmptyState[] = [
    firstEmptyState,
    {
        name: 'releases',
        title: 'No releases yet',
        description: 'Draft a release to publish your first version.',
        Illustration: FlipBoardIllustration
    },
    {
        name: 'photos',
        title: 'No photos yet',
        description: 'Add photos, or drop them anywhere on this page.',
        Illustration: PhotosIllustration
    },
    {
        name: 'notifications',
        title: 'No new notifications',
        description: 'Mentions, replies and review requests appear here.',
        Illustration: ChimesIllustration
    },
    {
        name: 'recordings',
        title: 'No recordings yet',
        description: 'Record a call and its transcript appears here.',
        Illustration: RecordingsIllustration
    },
    {
        name: 'secrets',
        title: 'No secrets stored yet',
        description: 'Add a secret to share it with your deployments.',
        Illustration: LockIllustration
    },
    {
        name: 'places',
        title: 'No places saved',
        description: 'Search for an address, or drop a pin on the map.',
        Illustration: PlacesIllustration
    },
    {
        name: 'backups',
        title: 'No backups yet',
        description: 'Run one now, or set a schedule to run them every night.',
        Illustration: BackupsIllustration
    }
]
