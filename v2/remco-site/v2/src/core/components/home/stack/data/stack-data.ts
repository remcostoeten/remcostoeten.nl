export type ToolSwapPair = readonly [tool: string, place: string]

export const toolSwaps: readonly ToolSwapPair[] = [
    ['Rust', 'Kiekje'],
    ['TypeScript', 'Spoar'],
    ['Tauri', 'Skriuw'],
    ['Go', 'Dora'],
    ['PHP', 'work'],
    ['Elixir', 'work']
]

type ToolGroup = {
    title: string
    tools: readonly string[]
}

export const toolGroups: readonly ToolGroup[] = [
    { title: 'Languages', tools: ['TypeScript', 'JavaScript', 'Rust', 'Go', 'HTML', 'CSS'] },
    {
        title: 'Frameworks & Libraries',
        tools: ['React', 'Next.js', 'Preact', 'Tauri', 'Expo', 'Hono', 'ElysiaJS', 'Tailwind CSS']
    },
    {
        title: 'Data',
        tools: ['PostgreSQL', 'LibSQL / Turso', 'Neon', 'Drizzle ORM', 'GraphQL / REST']
    },
    {
        title: 'Platforms & Deployment',
        tools: ['Cloudflare', 'Vercel', 'Docker', 'GitHub Actions']
    },
    { title: 'Learning on the job', tools: ['PHP / Symfony', 'Elixir', 'Infrastructure / Ops'] }
]
