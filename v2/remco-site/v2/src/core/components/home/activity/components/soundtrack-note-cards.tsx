import Image from 'next/image'
import { Fragment, type ReactNode } from 'react'

import type {
    AlbumInfo,
    ArtistInfo,
    ActivityInfo,
    RepoActivity,
    RepoInfo,
    Track
} from '@/types/semantics'

import { activitySubject } from '../utils/activity-phrase'
import { formatAgo, formatDuration, formatMoment } from '../utils/soundtrack'

type Portion = {
    share: number
    opacity: number
}

const side = 10
const step = 7.2
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const languageOpacities = [0.95, 0.5, 0.25]

function Name({ children }: { children: ReactNode }) {
    return <b className='font-normal text-foreground'>{children}</b>
}

function Names({ items }: { items: readonly string[] }) {
    return items.map((item, position) => (
        <Fragment key={item}>
            {position > 0 && (position === items.length - 1 ? ' and ' : ', ')}
            <Name>{item}</Name>
        </Fragment>
    ))
}

function Artwork({ src }: { src: string }) {
    return (
        <>
            <Image
                alt=''
                className='absolute inset-0 -z-10 size-full scale-150 object-cover opacity-35 blur-2xl saturate-150'
                height={72}
                src={src}
                unoptimized
                width={72}
            />
            <Image
                alt=''
                className='size-18 shrink-0 rounded-[3px] object-cover'
                height={72}
                src={src}
                unoptimized
                width={72}
            />
        </>
    )
}

function dotPath(from: number, to: number) {
    return Array.from({ length: to - from }, (_, offset) => {
        const cell = from + offset
        const x = (cell % side) * step + step / 2
        const y = Math.floor(cell / side) * step + step / 2
        return `M${x.toFixed(1)} ${y.toFixed(1)}h.01`
    }).join('')
}

function DotTile({ portions }: { portions: readonly Portion[] }) {
    let filled = 0
    const runs = portions.map(({ share, opacity }) => {
        const from = filled
        const dots = share > 0 ? Math.max(1, Math.round(share * side * side)) : 0
        filled = Math.min(side * side, from + dots)
        return { from, to: filled, opacity }
    })
    return (
        <svg
            aria-hidden='true'
            className='size-18 shrink-0 text-foreground'
            fill='none'
            stroke='currentColor'
            strokeLinecap='round'
            strokeWidth='3.6'
            viewBox='0 0 72 72'
        >
            {[...runs, { from: filled, to: side * side, opacity: 0.1 }].map((run) => (
                <path d={dotPath(run.from, run.to)} key={run.opacity} opacity={run.opacity} />
            ))}
        </svg>
    )
}

type NoteProps = {
    visual: ReactNode
    title: ReactNode
    meta: readonly (string | null | undefined | false)[]
    children?: ReactNode
}

function Note({ visual, title, meta, children }: NoteProps) {
    return (
        <span className='flex items-start gap-3.5 p-3.5'>
            {visual}
            <span className='grid min-w-0 flex-1 gap-1'>
                <span className='line-clamp-4 font-(family-name:--font-reckless) text-lg leading-5.5 font-light tracking-[-0.01em] text-pretty text-foreground'>
                    {title}
                </span>
                {children && (
                    <span className='line-clamp-4 text-xs leading-4.5 text-pretty text-muted-foreground'>
                        {children}
                    </span>
                )}
                <span className='mt-0.5 font-mono text-[10px] leading-4 text-muted-foreground uppercase tabular-nums'>
                    {meta.filter(Boolean).join(' · ')}
                </span>
            </span>
        </span>
    )
}

export function ArtistNote({ artist }: { artist: ArtistInfo }) {
    const { followers, genres, image, latestAlbum, name, topTracks } = artist
    return (
        <Note
            meta={[followers !== null && `${compact.format(followers)} followers`, ...genres]}
            title={name}
            visual={image && <Artwork src={image} />}
        >
            {topTracks.length > 0 && (
                <>
                    Known for <Names items={topTracks.map((track) => track.name)} />.{' '}
                </>
            )}
            {latestAlbum && (
                <>
                    Latest album <Name>{latestAlbum.name}</Name>, {latestAlbum.year}.
                </>
            )}
        </Note>
    )
}

export function TrackNote({ track, album }: { track: Track; album: AlbumInfo | null }) {
    const { details } = track
    if (!details) return null
    const { albumType, playedAt, totalTracks, trackNumber, year } = details
    return (
        <Note
            meta={[
                formatDuration(details.durationMs),
                playedAt ? `played ${formatMoment(playedAt)}` : 'playing now'
            ]}
            title={track.name}
            visual={<Artwork src={track.image} />}
        >
            From <Name>{details.album}</Name>, a {year} {albumType}
            {album?.label && ` on ${album.label}`}.
            {totalTracks > 1 && (
                <>
                    {' '}
                    Track {trackNumber} of {totalTracks}
                    {album?.previousTrack ? (
                        <>
                            , right after <Name>{album.previousTrack}</Name>
                        </>
                    ) : (
                        album?.nextTrack && (
                            <>
                                , right before <Name>{album.nextTrack}</Name>
                            </>
                        )
                    )}
                    .
                </>
            )}
        </Note>
    )
}

type RepoNoteProps = {
    name: string
    repo: RepoInfo
    now: number
}

export function RepoNote({ name, repo, now }: RepoNoteProps) {
    const { description, languages, pushedAt, stars } = repo
    return (
        <Note
            meta={[
                ...languages.map((item) => `${item.name} ${Math.round(item.share * 100)}%`),
                stars > 0 && `${compact.format(stars)} ${stars === 1 ? 'star' : 'stars'}`,
                `pushed ${formatAgo(pushedAt, now)}`
            ]}
            title={name}
            visual={
                <DotTile
                    portions={languages.map(({ share }, position) => ({
                        share,
                        opacity: languageOpacities[position]
                    }))}
                />
            }
        >
            {description}
        </Note>
    )
}

type ActivityNoteProps = {
    activity: RepoActivity
    info: ActivityInfo | null
}

export function ActivityNote({ activity, info }: ActivityNoteProps) {
    const changes = info?.changes
    const changed = changes ? changes.additions + changes.deletions : 0
    return (
        <Note
            meta={[
                changes && `+${changes.additions} −${changes.deletions}`,
                changes && `${changes.files} ${changes.files === 1 ? 'file' : 'files'}`,
                formatMoment(activity.happenedAt)
            ]}
            title={activitySubject(activity)}
            visual={
                <DotTile
                    portions={
                        changes && changed > 0
                            ? [
                                  { share: changes.additions / changed, opacity: 0.95 },
                                  { share: changes.deletions / changed, opacity: 0.35 }
                              ]
                            : []
                    }
                />
            }
        >
            {info?.body}
        </Note>
    )
}
