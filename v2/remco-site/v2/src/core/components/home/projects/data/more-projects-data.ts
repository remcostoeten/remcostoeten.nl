import type { Href } from '@/types/semantics'

type MoreProjectKind = 'app' | 'ui' | 'npm' | 'cli' | 'ext'

type MoreProject = {
    name: string
    desc: string
    kind: MoreProjectKind
    github: Href
    live?: Href
}

export const moreProjects: readonly MoreProject[] = [
    {
        name: 'Zentjes',
        desc: 'Split expenses and settle shared costs.',
        kind: 'app',
        github: 'https://github.com/remcostoeten/zentjes',
        live: 'https://zentjes.vercel.app'
    },
    {
        name: 'Beautiful File Tree',
        desc: 'File tree component with code highlighting.',
        kind: 'ui',
        github: 'https://github.com/remcostoeten/Beautiful-interactive-file-tree',
        live: 'https://beautiful-file-tree-v2.vercel.app'
    },
    {
        name: 'Use shortcuts',
        desc: 'Keyboard shortcuts with a chainable API.',
        kind: 'npm',
        github: 'https://github.com/remcostoeten/use-shortcut',
        live: 'https://use-shortcuts.vercel.app/use-shortcut'
    },
    {
        name: 'Turso DB Creator',
        desc: 'Creates Turso databases and env credentials.',
        kind: 'cli',
        github: 'https://github.com/remcostoeten/Turso-db-creator-auto-retrieve-env-credentials'
    },
    {
        name: 'CSS Theme Creator',
        desc: 'Turns an image into a Tailwind or CSS theme.',
        kind: 'app',
        github: 'https://github.com/remcostoeten/theme-color-config-creator'
    },
    {
        name: 'gh-select',
        desc: 'GitHub CLI extension for picking a repo.',
        kind: 'cli',
        github: 'https://github.com/remcostoeten/gh-select'
    },
    {
        name: 'OAuth App Automator',
        desc: 'Creates GitHub and Google OAuth apps.',
        kind: 'cli',
        github: 'https://github.com/remcostoeten/automatic-oauth-github-creator'
    },
    {
        name: 'btwfyi',
        desc: 'Task list inside your dev environment.',
        kind: 'npm',
        github: 'https://github.com/remcostoeten/btwfyi'
    },
    {
        name: 'Geolocation Manager',
        desc: 'Chrome extension that spoofs your location.',
        kind: 'ext',
        github: 'https://github.com/remcostoeten/geolocation-manager'
    },
    {
        name: 'Fync',
        desc: 'One API for GitHub, Vercel, Spotify and more.',
        kind: 'npm',
        github: 'https://github.com/remcostoeten/fync'
    },
    {
        name: 'Servo',
        desc: 'Starts and manages projects in the terminal.',
        kind: 'cli',
        github: 'https://github.com/remcostoeten/servo'
    },
    {
        name: 'Drizzleasy',
        desc: 'Helpers for Drizzle ORM.',
        kind: 'npm',
        github: 'https://github.com/remcostoeten/drizzleasy'
    }
]
