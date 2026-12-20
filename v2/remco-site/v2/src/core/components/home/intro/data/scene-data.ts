import type { Hex } from '@/types/semantics'

type NotePart = readonly ['syntax' | 'text' | 'bold', string]

export type NoteLine = {
    type: 'heading' | 'paragraph' | 'todo'
    done?: boolean
    parts: readonly NotePart[]
}

export const noteLines: readonly NoteLine[] = [
    {
        type: 'heading',
        parts: [
            ['syntax', '## '],
            ['text', 'Weekly notes']
        ]
    },
    {
        type: 'paragraph',
        parts: [
            ['text', 'Ship '],
            ['syntax', '**'],
            ['bold', 'Dora 0.9'],
            ['syntax', '**'],
            ['text', ' before Friday.']
        ]
    },
    {
        type: 'todo',
        parts: [
            ['syntax', '- [ ] '],
            ['text', 'Query planner']
        ]
    },
    {
        type: 'todo',
        parts: [
            ['syntax', '- [ ] '],
            ['text', 'Sync engine']
        ]
    },
    {
        type: 'todo',
        done: true,
        parts: [
            ['syntax', '- [x] '],
            ['text', 'Release notes']
        ]
    }
]

type ColumnKey = 'PK' | 'FK' | ''

type DoraTable = {
    name: string
    rows: string
    x: number
    y: number
    columns: readonly (readonly [string, ColumnKey])[]
}

export const doraTables: readonly DoraTable[] = [
    {
        name: 'users',
        rows: '8.4k',
        x: 10,
        y: 56,
        columns: [
            ['id', 'PK'],
            ['name', ''],
            ['plan', '']
        ]
    },
    {
        name: 'orders',
        rows: '31k',
        x: 114,
        y: 84,
        columns: [
            ['id', 'PK'],
            ['user_id', 'FK'],
            ['product_id', 'FK'],
            ['total', '']
        ]
    },
    {
        name: 'products',
        rows: '48',
        x: 230,
        y: 46,
        columns: [
            ['id', 'PK'],
            ['name', ''],
            ['price', '']
        ]
    }
]

type ColumnRef = readonly [string, string]

export const doraLinks: readonly (readonly [ColumnRef, ColumnRef])[] = [
    [
        ['users', 'id'],
        ['orders', 'user_id']
    ],
    [
        ['products', 'id'],
        ['orders', 'product_id']
    ]
]

export const doraEngine: readonly [string, Hex] = ['postgres', '#4f86c6']

export const doraQuery = {
    text: 'select u.name, sum(o.total) from users u join orders o on o.user_id = u.id group by u.name;',
    litTables: ['users', 'orders'],
    litColumns: ['users.id', 'orders.user_id'],
    litLink: 0,
    title: '312 rows',
    meta: '9 ms',
    rows: [
        ['Anna', '€ 1,240'],
        ['Joost', '€ 980'],
        ['Mila', '€ 765']
    ]
} as const

export const spoarRoutes = [
    { path: '/', label: 'Home', count: 412 },
    { path: '/projects', label: 'Projects', count: 268 },
    { path: '/dora', label: 'Dora', count: 191 },
    { path: '/blog', label: 'Blog', count: 87 }
] as const

export const visitorBars: readonly number[] = [
    0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.7, 0.9, 0.62, 0.75, 0.84, 0.46
]
