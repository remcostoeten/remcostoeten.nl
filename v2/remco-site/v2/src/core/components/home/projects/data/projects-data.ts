import type { Href } from '@/types/semantics'

type ProjectBadge = 'alpha' | 'beta' | 'sdk'

export type ProjectShot = {
    src: string
    width: number
    height: number
    alt: string
}

export type ProjectScene = {
    dark: string
    light: string
    width: number
    height: number
    alt: string
}

type ProjectLink = {
    label: string
    href: Href
}

export type Project = {
    slug: string
    title: string
    description: string
    highlights: readonly string[]
    runs: string
    badge: ProjectBadge
    stack: readonly string[]
    site: ProjectLink
    github: Href
    post: string
} & ({ scene: ProjectScene; shot?: never } | { shot: ProjectShot; scene?: never })

export const projects: readonly Project[] = [
    {
        slug: 'skriuw',
        title: 'Skriuw',
        description:
            'A notes app that works offline and keeps your notes on your own device. It runs on macOS, Windows, Linux and the web, with iOS and Android in alpha.',
        highlights: [
            'A rich-text editor that saves Markdown',
            'Tags, people and note links, with backlinks',
            'A Git history of every save',
            'Imports from Obsidian, Notion, Bear and Apple Notes',
            'Nine themes and a command palette',
            'AI tools on a local Ollama model or your own key'
        ],
        runs: 'macOS, Windows, Linux and the web',
        badge: 'beta',
        stack: ['Rust', 'Tauri', 'React', 'SQLite'],
        site: { label: 'Open in browser', href: 'https://skriuw.com/app' },
        github: 'https://github.com/remcostoeten/skriuw',
        post: 'skriuw-a-year-and-1700-commits',
        scene: {
            dark: '/projects/skriuw-board-dark.webp',
            light: '/projects/skriuw-board-light.webp',
            width: 1600,
            height: 1043,
            alt: 'A Skriuw note with a folder of books shown as a board'
        }
    },
    {
        slug: 'dora',
        title: 'Dora',
        description:
            'A desktop database client for PostgreSQL, MySQL, SQLite, DuckDB, Redis and six other engines. Browse tables, edit rows in place and run SQL.',
        highlights: [
            'Edit rows in place, with a dry run first',
            'A SQL console with tabs and Vim keys',
            'Drizzle and Prisma queries with autocomplete',
            'Schema diffs that write the migration',
            'CSV, JSON and Parquet files as tables',
            'Sign in to Supabase, Neon, Turso and more'
        ],
        runs: 'macOS, Windows and Linux',
        badge: 'beta',
        stack: ['Rust', 'Tauri', 'React', 'Monaco'],
        site: { label: 'Try the demo', href: 'https://doradb.app/app' },
        github: 'https://github.com/remcostoeten/dora',
        post: 'dora-one-interface-twelve-databases',
        scene: {
            dark: '/projects/dora-dark.webp',
            light: '/projects/dora-light.webp',
            width: 1600,
            height: 1043,
            alt: 'Dora showing the customers table of a demo PostgreSQL database'
        }
    },
    {
        slug: 'spoar',
        title: 'Spoar',
        description:
            'Web analytics on your own Postgres database. It sets no cookies and never stores raw IP addresses.',
        highlights: [
            'Pageviews, events, errors and page speed',
            'One SDK for the browser and the server',
            'React and Next.js entries',
            'A first-party proxy on your own domain',
            'A debug console with a query editor',
            'Self-hosted with one setup command'
        ],
        runs: 'Your own Postgres',
        badge: 'sdk',
        stack: ['TypeScript', 'Hono', 'Postgres'],
        site: { label: 'Docs', href: 'https://analytics.remcostoeten.nl' },
        github: 'https://github.com/remcostoeten/analytics',
        post: 'spoar-analytics-on-your-own-postgres',
        shot: {
            src: '/projects/spoar-visitors.webp',
            width: 915,
            height: 630,
            alt: 'Spoar dashboard with a line chart of visitors over the last 30 days'
        }
    },
    {
        slug: 'kiekje',
        title: 'Kiekje',
        description:
            'A screenshot and screen recording app for Linux. It freezes the screen the moment you press the key, so you select from a still frame, then mark it up, copy it and keep it in a gallery.',
        highlights: [
            'Region, window, full screen and text capture',
            '14 annotation tools, from arrows to pixelate',
            'Screen and region recording, with GIF export',
            'Pin a capture above your windows',
            'A gallery with search and filters',
            'Colour picker and pixel loupe'
        ],
        runs: 'Plasma, Hyprland, Sway and GNOME',
        badge: 'alpha',
        stack: ['Rust', 'GTK 4', 'Wayland'],
        site: { label: 'Website', href: 'https://remcostoeten.github.io/kiekje/' },
        github: 'https://github.com/remcostoeten/kiekje',
        post: 'kiekje-screenshots-from-a-frozen-frame',
        shot: {
            src: '/projects/kiekje-editor.webp',
            width: 1100,
            height: 757,
            alt: 'Kiekje annotation editor with a box, an arrow, numbered steps and text drawn on a capture of code'
        }
    },
    {
        slug: 'kuizer',
        title: 'Kuizer',
        description:
            'A disk cleaner for developers on Linux and macOS. It finds node_modules, build output, caches and toolchains, then removes only what you select.',
        highlights: [
            'node_modules, target and other build output',
            'Tool caches, old toolchains and Docker leftovers',
            'Checks every item again right before it deletes',
            'Skips browser profiles, keys and keyrings',
            'Puts a run back from the trash',
            'A desktop app, a TUI and a CLI'
        ],
        runs: 'Linux and macOS',
        badge: 'beta',
        stack: ['Rust', 'GPUI', 'Ratatui'],
        site: { label: 'Website', href: 'https://kuizer.app' },
        github: 'https://github.com/remcostoeten/kuizer',
        post: 'kuizer-a-disk-cleaner-that-checks-twice',
        shot: {
            src: '/projects/kuizer-artifacts.webp',
            width: 1100,
            height: 711,
            alt: 'Kuizer listing project artifacts by size, with three node_modules and target folders selected for deletion'
        }
    }
]
