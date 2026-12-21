export type JobKey = 'nextgen' | 'brainstud' | 'pleio' | 'lasaulec' | 'tickles' | 'roc'

export type StoryJob = {
    key: JobKey
    company: string
    initials: string
    current?: boolean
    role: string
    from: number
    to: number | 'Present'
    place: string
    kind: string
    award?: string
    points: string[]
    stack?: string[]
    link?: { to: JobKey; text: string }
}

type CvJob = {
    key: JobKey
    from: number
    to: number
    now?: boolean
    role: string
    company: string
    when: string
    points: string[]
}

export type CvSegment = {
    key: JobKey
    span: number
    label: string
    tone: string
    edu?: boolean
    now?: boolean
}

export const story: StoryJob[] = [
    {
        key: 'nextgen',
        company: 'NextGen Automotive Group',
        initials: 'NG',
        current: true,
        role: 'Full-Stack Developer',
        from: 2026,
        to: 'Present',
        place: 'In-house',
        kind: 'Full-Time',
        award: 'Website of the Year, automotive category',
        points: [
            'Customer portals and internal tools, front end and back end.',
            'Moving into infrastructure too.'
        ],
        stack: ['Preact', 'React', 'GraphQL/REST', 'PHP/Symfony', 'Elixir']
    },
    {
        key: 'brainstud',
        company: 'Brainstud / Allyoucanlearn',
        initials: 'BS',
        role: 'Front End Developer',
        from: 2025,
        to: 2026,
        place: 'Zwolle, hybrid',
        kind: 'Full-Time',
        points: ['Built an e-learning platform for mbo students, used by several schools.']
    },
    {
        key: 'pleio',
        company: 'Pleio',
        initials: 'PL',
        role: 'Front End Developer',
        from: 2023,
        to: 2025,
        place: 'Remote',
        kind: 'Full-Time',
        points: [
            'Open-source platforms for Dutch ministries and municipalities.',
            'Rebuilt the front end of the FSV fraud detection platform.'
        ]
    },
    {
        key: 'lasaulec',
        company: 'Lasaulec / Distil',
        initials: 'LD',
        role: 'Front End Developer',
        from: 2022,
        to: 2023,
        place: 'Remote',
        kind: 'Full-Time',
        points: [
            'Rebuilt the webshop front end and shipped internal React tools, from design to production.'
        ]
    },
    {
        key: 'tickles',
        company: 'Tickles',
        initials: 't.',
        role: 'Front End Developer',
        from: 2016,
        to: 2022,
        place: 'Lemmer / Joure',
        kind: 'Full-Time',
        points: ['Magento 2 webshops for B2B and B2C clients.']
    },
    {
        key: 'roc',
        company: 'ROC Friese Poort',
        initials: 'FP',
        role: 'Interactive Graphic Design',
        from: 2012,
        to: 2016,
        place: 'Sneek',
        kind: 'Graduated',
        points: ['College, with my web internship at Tickles.'],
        link: { to: 'tickles', text: 'My internship at Tickles led to my first job' }
    }
]

export const cvJobs: CvJob[] = [
    {
        key: 'nextgen',
        from: 2026,
        to: 2026.95,
        now: true,
        role: 'Full-Stack Developer',
        company: 'NextGen Automotive Group',
        when: '2026 - Now',
        points: [
            'Building customer facing portals and internal tooling for the automotive business.',
            'Working across the front end and the back end, and slowly into infrastructure and ops.',
            'Won Website of the Year in the automotive category with the team.'
        ]
    },
    {
        key: 'brainstud',
        from: 2025,
        to: 2026,
        role: 'Front End Developer',
        company: 'Brainstud / Allyoucanlearn',
        when: '2025 - 2026',
        points: [
            'Built an e-learning platform with Next.js, TypeScript and React Query, used by several schools.',
            'Shipped scoped features end to end in six-week Shape Up cycles.',
            'Talked to a Laravel backend through a custom REST layer.'
        ]
    },
    {
        key: 'pleio',
        from: 2023,
        to: 2025,
        role: 'Front End Developer',
        company: 'Pleio',
        when: '2023 - 2025',
        points: [
            'Open-source government platforms for Dutch ministries and municipalities, in React, GraphQL and Django.',
            'Rebuilt the front end of the FSV fraud detection platform.',
            'Brought existing applications up to WCAG AA.'
        ]
    },
    {
        key: 'lasaulec',
        from: 2022,
        to: 2023,
        role: 'Software Developer',
        company: 'Lasaulec / Distil',
        when: '2022 - 2023',
        points: [
            'Rebuilt the full webshop front end in Razor, SCSS and JavaScript.',
            'Shipped internal React tools on my own, from design to production.'
        ]
    },
    {
        key: 'tickles',
        from: 2016,
        to: 2022,
        role: 'Front End Developer',
        company: 'Tickles',
        when: '2016 - 2022',
        points: [
            'Custom Magento 2 webshops for B2B and B2C clients.',
            'Started here as an intern and grew into delivering client work across several projects at once.'
        ]
    }
]

export const cvSkills: [string, string][] = [
    ['Languages', 'TypeScript, JavaScript, shell, Python, Lua'],
    ['Frameworks', 'React, Next.js, TanStack Start, Solid, Svelte'],
    ['Backend', 'Node.js, Hono, Elysia, Express, RSC, edge runtimes'],
    ['Data', 'PostgreSQL, SQLite, LibSQL, Turso, Drizzle, Prisma'],
    ['Styling', 'CSS, SCSS, Tailwind CSS, Figma'],
    ['Tooling', 'Git, Docker, Bun, Vite, Playwright, Vitest, GitHub Actions']
]

const cvStart = 2012
const cvEnd = 2027
const shortLabels: Partial<Record<JobKey, string>> = {
    nextgen: 'NG',
    brainstud: 'BS',
    lasaulec: 'LD'
}

export const cvSegments: CvSegment[] = [
    { key: 'roc', span: 4, label: 'ROC', tone: '0%', edu: true },
    ...[...cvJobs].reverse().map((job, index) => ({
        key: job.key,
        span: job.to - job.from,
        label:
            job.to - job.from >= 2
                ? job.company.split(' / ')[0]
                : (shortLabels[job.key] ?? job.company),
        tone: `${38 + (index + 1) * 12}%`,
        now: job.now
    }))
]

export const cvYears = Array.from(
    { length: Math.floor((cvEnd - cvStart) / 2) + 1 },
    (_, index) => cvStart + index * 2
)
    .filter((year) => year < cvEnd)
    .map((year) => ({ year, left: `${((year - cvStart) / (cvEnd - cvStart)) * 100}%` }))
