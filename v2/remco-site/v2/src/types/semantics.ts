export type Href = `https://${string}` | `/${string}` | `#${string}`

export type Hex = `#${string}`

export type IsoDate = `${number}-${number}-${number}`

export type IsoDateTime = `${IsoDate}T${string}`

export type BlogTopic = 'Engineering' | 'Guides' | 'Personal'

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

export type PublicCommit = {
    repo: string
    message: string
    date: IsoDate
    committedAt: IsoDateTime
    url: Href
}

export type TrackDetails = {
    album: string
    albumType: string
    year: string
    trackNumber: number
    totalTracks: number
    durationMs: number
    popularity: number
    playedAt: IsoDateTime | null
}

export type Track = {
    name: string
    artist: string
    image: Href
    url?: Href
    details?: TrackDetails
}

export type SoundtrackEntry = {
    commit: PublicCommit
    track: Track
}
