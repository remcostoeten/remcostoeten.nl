export type Href = `https://${string}` | `/${string}` | `#${string}`

export type Hex = `#${string}`

export type IsoDate = `${number}-${number}-${number}`

export type IsoDateTime = `${IsoDate}T${string}`

export type BlogTopic = 'Engineering' | 'Guides' | 'Personal'

export type PostWord = {
    word: string
    say?: string
    kind: string
    language: string
    meaning: string
}

export type BlogPost = {
    slug: string
    file: string
    title: string
    summary: string
    publishedAt: IsoDate
    updatedAt?: IsoDate
    tags: readonly string[]
    topic: BlogTopic
    readMinutes: number
    source: string
    word?: PostWord
}

export type ToolCategory = 'text' | 'geo' | 'media'

export type LemmerWeather = {
    code: number
    temperature: number
    windSpeed: number
    windGust: number
    windDirection: number
    cloudCover: number
    rain: number
    snowfall: number
    snowDepth: number
    visibility: number
    frozen: boolean
}

export type ContributionCalendar = {
    start: IsoDate
    days: readonly number[]
}

export type ActivityKind = 'commit' | 'release' | 'issue' | 'pull'

export type RepoActivity = {
    id: string
    kind: ActivityKind
    repo: string
    message: string
    happenedAt: IsoDateTime
    url: Href
}

export type RepoInfo = {
    description: string | null
    stars: number
    pushedAt: IsoDateTime
    languages: readonly { name: string; share: number }[]
}

export type ActivityInfo = {
    body: string | null
    changes: { additions: number; deletions: number; files: number } | null
    repo: RepoInfo | null
}

export type TrackDetails = {
    album: string
    albumId: string
    albumType: string
    year: string
    trackNumber: number
    totalTracks: number
    durationMs: number
    popularity: number
    playedAt: IsoDateTime | null
}

export type ArtistRef = {
    id: string
    name: string
}

export type Track = {
    id?: string
    name: string
    artist: string
    artists?: readonly ArtistRef[]
    image: Href
    url?: Href
    details?: TrackDetails
}

export type ArtistInfo = ArtistRef & {
    image: Href | null
    followers: number | null
    genres: readonly string[]
    topTracks: readonly { name: string; image: Href | null; durationMs: number }[]
    latestAlbum: { name: string; year: string } | null
}

export type AlbumInfo = {
    label: string | null
    previousTrack: string | null
    nextTrack: string | null
}

export type TrackInfo = {
    artists: readonly ArtistInfo[]
    album: AlbumInfo | null
}

export type NowPlaying = {
    track: Track
    progressMs: number
    durationMs: number
}

export type SoundtrackEntry = {
    activity: RepoActivity
    track: Track
}

export type FavoriteScope = 'animated-icons' | 'empty-states'

export type FavoriteCounts = Readonly<Record<string, number>>
