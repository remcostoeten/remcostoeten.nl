'use client'

import { useEffect } from 'react'

import { installIconHover } from '@/core/components/packages/animated-icons/icon-frame'
import { AnimatedSearchIcon } from '@/core/components/packages/animated-icons/icons/search'
import { EmptyState } from '@/core/components/packages/empty-state/empty-state'
import type { FavoriteCounts } from '@/types/semantics'

import { TermLink } from '../wall/term-link'
import { useWallFavorites } from '../wall/use-wall-favorites'
import { Wall, type WallFinder } from '../wall/wall'
import { WallHeader, wallLinkClass } from '../wall/wall-header'
import { iconEntries, type IconEntry } from './entries'
import { iconFinder } from './find-icons'
import { IconDetail } from './icon-detail'

type Props = {
    counts: FavoriteCounts
    install: string
}

const docs = { id: 'install', label: 'How to use them' }

const shadcn = {
    signature: 'import { Button } from "@/components/ui/button"',
    text: 'Ready-made React components that are copied into your project as source code, so you can change them. Its command also installs components from other sites, like this one.'
}

const finder: WallFinder = {
    label: `Search ${iconEntries.length} icons`,
    ...iconFinder,
    noMatches: (query, clear) => (
        <EmptyState
            actions={[{ id: 'clear', label: 'Clear search', onClick: clear, variant: 'secondary' }]}
            className='border-b border-(--color-border-subtle) [--es-background:var(--color-page-bg)] [--font-geist:var(--font-figtree)]'
            description='Try what the icon shows or does, such as arrow, delete or money.'
            headingLevel='p'
            illustration={<AnimatedSearchIcon size={40} />}
            title={`No icon found for “${query}”`}
        />
    )
}

function drawTile(entry: IconEntry) {
    return <entry.Icon size={28} />
}

function drawHeader() {
    return (
        <WallHeader
            color='text-[hsl(var(--sh-function))]'
            framework='React'
            name='Animated Icons'
            title='Animated icons for'
        >
            <p>
                {iconEntries.length}&nbsp;React stroke icons whose parts move on hover, keyboard
                focus or a change of state. Each part has its own CSS keyframes, so there is no
                animation library.
            </p>
            <p>
                Install them with one{' '}
                <TermLink doc={shadcn} href='https://ui.shadcn.com'>
                    shadcn
                </TermLink>{' '}
                command, or click an icon to copy its code or install only that one. The trigger,
                size and stroke width can all be changed.
            </p>
            <p>
                Further down you can read{' '}
                <a className={wallLinkClass} href='#install'>
                    how to install and play them
                </a>
                .
            </p>
        </WallHeader>
    )
}

export function IconsWall({ counts, install }: Props) {
    useEffect(() => installIconHover(), [])
    const favorites = useWallFavorites('animated-icons', counts)

    return (
        <Wall
            Detail={IconDetail}
            dense
            docs={docs}
            entries={iconEntries}
            favorites={favorites}
            featuredId='search'
            finder={finder}
            header={drawHeader}
            hoverPlays
            illustration={drawTile}
            install={{
                collection: 'animated-icons',
                command: install,
                explanation: `Adds all ${iconEntries.length} icons to components/animated-icons`
            }}
        />
    )
}
