import type { ToolCategory } from '@/types/semantics'

import {
    BracesIcon,
    CoordinateIcon,
    DiffIcon,
    FindReplaceIcon,
    GifToVideoIcon,
    ImageConvertIcon,
    LinkExtractIcon,
    LocateIcon,
    RadiusIcon,
    RemoveDuplicateLinesIcon,
    SortLinesIcon,
    SvgToReactIcon,
    VideoConvertIcon,
    VideoToGifIcon
} from '../components/icons/animated-icons'
import type { ToolDefinition } from '../types'

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, string> = {
    text: 'Text',
    geo: 'Maps',
    media: 'Media'
}

export const TOOL_CATEGORIES = Object.keys(TOOL_CATEGORY_LABELS) as ToolCategory[]

export const TOOLS = [
    {
        slug: 'find-replace',
        name: 'Find & Replace',
        description:
            'Find and replace with regex, extract matches, convert case, join, split and sort lines, with workspaces, snapshots and history.',
        updatedAt: '2026-07-04',
        category: 'text',
        icon: FindReplaceIcon,
        keywords: [
            'search',
            'replace',
            'regex',
            'substitute',
            'sed',
            'text',
            'extract matches',
            'case converter',
            'camelcase',
            'snake case',
            'join lines',
            'add prefix to lines',
            'sql in list'
        ]
    },
    {
        slug: 'diff-checker',
        name: 'Diff Checker',
        description: 'Compare two texts with line, word, or character level diffs.',
        updatedAt: '2026-07-12',
        category: 'text',
        icon: DiffIcon,
        keywords: ['diff', 'compare', 'changes', 'text', 'character']
    },
    {
        slug: 'remove-duplicate-lines',
        name: 'Remove Duplicate Lines',
        description:
            'Paste a list and get it back without duplicate lines. Ignore case or surrounding whitespace, drop empty lines, and keep the first or last occurrence.',
        updatedAt: '2026-12-16',
        category: 'text',
        icon: RemoveDuplicateLinesIcon,
        keywords: [
            'remove duplicate lines',
            'dedupe',
            'deduplicate',
            'unique lines',
            'duplicate remover',
            'remove duplicates from list',
            'empty lines',
            'text'
        ]
    },
    {
        slug: 'sort-lines',
        name: 'Sort Lines',
        description:
            'Sort lines alphabetically, in natural number order, by length, reversed or shuffled. Optionally ignore case and remove empty or duplicate lines.',
        updatedAt: '2026-12-16',
        category: 'text',
        icon: SortLinesIcon,
        keywords: [
            'sort lines',
            'alphabetize',
            'alphabetical order',
            'sort list',
            'natural sort',
            'numeric sort',
            'sort by length',
            'reverse lines',
            'shuffle lines',
            'randomize list',
            'text'
        ]
    },
    {
        slug: 'json-tool',
        name: 'JSON Tool',
        description:
            'Validate, format and minify JSON, sort its keys, and convert it to a TypeScript type, YAML or CSV, with the exact line and column of every syntax error.',
        updatedAt: '2026-08-01',
        category: 'text',
        icon: BracesIcon,
        keywords: [
            'json',
            'json formatter',
            'json beautifier',
            'pretty print',
            'json validator',
            'minify',
            'json to typescript',
            'json to yaml',
            'json to csv',
            'sort keys',
            'parse error',
            'lint'
        ]
    },
    {
        slug: 'svg-converter',
        name: 'SVG to React',
        description:
            'Extract, sanitize, preview and convert one or many SVGs into deterministic React TSX components and local ZIP packages.',
        updatedAt: '2026-08-01',
        category: 'text',
        icon: SvgToReactIcon,
        keywords: ['svg', 'react', 'tsx', 'icon', 'converter', 'component', 'sanitize', 'zip']
    },
    {
        slug: 'link-extractor',
        name: 'Link Extractor',
        description:
            'Paste any text and pull the links out of it. Keep or delete lines by word, keep only links or only prose, put every link on its own line, sort, dedupe, and open them in batches.',
        updatedAt: '2026-08-01',
        category: 'text',
        icon: LinkExtractIcon,
        keywords: [
            'link extractor',
            'url extractor',
            'text extractor',
            'extract links',
            'extract urls',
            'filter lines',
            'delete lines containing',
            'keep lines containing',
            'grep',
            'open links',
            'bulk open',
            'sort links',
            'dedupe',
            'url list'
        ]
    },
    {
        slug: 'coordinate-marker',
        name: 'Coordinate Marker',
        description:
            'Click anywhere on the map to drop a pin and capture latitude, longitude, city and address. Saved locally in your browser.',
        updatedAt: '2026-08-01',
        category: 'geo',
        icon: CoordinateIcon,
        keywords: [
            'coordinates',
            'latitude',
            'longitude',
            'map',
            'pin',
            'marker',
            'geo',
            'location',
            'address',
            'nominatim',
            'reverse geocode'
        ]
    },
    {
        slug: 'my-location',
        name: 'My Location',
        description:
            'Detect where you are right now and resolve it to latitude, longitude, street, postcode, city and country. Copy any value, all of them, or the whole thing as JSON.',
        updatedAt: '2026-07-11',
        category: 'geo',
        icon: LocateIcon,
        keywords: [
            'my location',
            'current location',
            'geolocation',
            'gps',
            'where am i',
            'latitude',
            'longitude',
            'coordinates',
            'city',
            'address',
            'postcode',
            'reverse geocode',
            'copy'
        ]
    },
    {
        slug: 'hemelsbreed',
        name: 'Hemelsbreed Radius',
        description:
            'Plot as-the-crow-flies radius circles on a map of the Netherlands from any address, postcode or click, then see where they overlap to pinpoint a location.',
        updatedAt: '2026-08-01',
        category: 'geo',
        icon: RadiusIcon,
        keywords: [
            'hemelsbreed',
            'radius',
            'circle',
            'map',
            'distance',
            'kilometer',
            'km',
            'postcode',
            'address',
            'netherlands',
            'nederland',
            'geo',
            'crow',
            'triangulate'
        ]
    },
    {
        slug: 'heic-converter',
        name: 'HEIC Converter',
        description:
            'Convert iPhone HEIC and HEIF photos to JPG or PNG in your browser. Batch convert, preview and download without uploading anything.',
        updatedAt: '2026-08-10',
        category: 'media',
        icon: ImageConvertIcon,
        keywords: [
            'heic to jpg',
            'heic to jpeg',
            'heic to png',
            'heif converter',
            'iphone photo',
            'image converter',
            'batch converter'
        ]
    },
    {
        slug: 'sendable-video',
        name: 'Sendable Video',
        description:
            'Convert any video into an MP4 that WhatsApp Web and other chat apps accept, or into an optimized GIF. Trim the clip first if you want. Everything runs in your browser, nothing is uploaded.',
        updatedAt: '2026-08-01',
        category: 'media',
        icon: VideoConvertIcon,
        keywords: [
            'video',
            'video converter',
            'mp4',
            'whatsapp',
            'whatsapp web',
            'sendable',
            'gif',
            'video to gif',
            'mov to mp4',
            'mkv to mp4',
            'hevc',
            'h264',
            'compress',
            'trim',
            'ffmpeg'
        ]
    },
    {
        slug: 'gif-to-video',
        name: 'GIF to Video',
        description:
            'Turn an animated GIF into a compact MP4 or WebM, usually many times smaller, with quality presets and an instant result preview. Runs entirely in your browser.',
        updatedAt: '2026-08-01',
        category: 'media',
        icon: GifToVideoIcon,
        keywords: [
            'gif to mp4',
            'gif to webm',
            'gif to video',
            'gif converter',
            'compress gif',
            'animated gif',
            'shrink gif',
            'mp4',
            'webm',
            'ffmpeg'
        ]
    },
    {
        slug: 'video-to-gif',
        name: 'Video to GIF',
        description:
            'Convert a video clip into an optimized looping GIF. Control framerate, width and quality, and render a quick preview with a size estimate before committing to the full clip. Runs entirely in your browser.',
        updatedAt: '2026-08-01',
        category: 'media',
        icon: VideoToGifIcon,
        keywords: [
            'video to gif',
            'mp4 to gif',
            'mov to gif',
            'gif maker',
            'gif creator',
            'animated gif',
            'fps',
            'palette',
            'loop',
            'ffmpeg'
        ]
    }
] as const satisfies readonly ToolDefinition[]

export type ToolSlug = (typeof TOOLS)[number]['slug']

const SEARCH_HAYSTACKS = new Map<string, string>(
    TOOLS.map((tool) => [
        tool.slug,
        [tool.name, tool.description, ...tool.keywords].join(' ').toLowerCase()
    ])
)

/**
 * @name searchTools
 * @description Filters the tool registry to tools whose name, description and keywords contain every search term.
 * @example searchTools("gif mp4")
 */
export function searchTools(query: string): readonly ToolDefinition[] {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (terms.length === 0) return TOOLS
    return TOOLS.filter((tool) => {
        const haystack = SEARCH_HAYSTACKS.get(tool.slug) ?? ''
        return terms.every((term) => haystack.includes(term))
    })
}

/**
 * @name getToolBySlug
 * @description Looks up a tool definition by its URL slug.
 * @example getToolBySlug("json-tool")?.name
 */
export function getToolBySlug(slug: string): ToolDefinition | undefined {
    return TOOLS.find((tool) => tool.slug === slug)
}

/**
 * @name getToolCountsByCategory
 * @description Counts the tools in each category for the filter buttons.
 * @example getToolCountsByCategory().media
 */
export function getToolCountsByCategory(): Record<ToolCategory, number> {
    return TOOLS.reduce(
        (counts, tool) => {
            counts[tool.category] += 1
            return counts
        },
        Object.fromEntries(TOOL_CATEGORIES.map((category) => [category, 0])) as Record<
            ToolCategory,
            number
        >
    )
}

/**
 * @name getToolsGroupedByCategory
 * @description Groups the tools by category, leaving out empty categories.
 * @example getToolsGroupedByCategory().map((group) => group.category)
 */
export function getToolsGroupedByCategory(): readonly {
    category: ToolCategory
    tools: readonly ToolDefinition[]
}[] {
    return TOOL_CATEGORIES.map((category) => ({
        category,
        tools: TOOLS.filter((tool) => tool.category === category)
    })).filter((group) => group.tools.length > 0)
}

/**
 * @name isToolSlug
 * @description Narrows a route segment to a slug that exists in the tool registry.
 * @example if (!isToolSlug(slug)) notFound()
 */
export function isToolSlug(slug: string): slug is ToolSlug {
    return TOOLS.some((tool) => tool.slug === slug)
}
