import { card, loft, wire, type Decal, type Solid, type Vec } from './engine'
import { area, box, lathe, ring, smoothPath, stroke } from './shapes'

export const LAMP: Vec = [-92, -14, 92]

export const desk = box([-178, -104, -8], [356, 208, 8], {
    round: 10,
    tone: 0.5,
    decals: [
        stroke(
            [
                [-128, 10, 0],
                [150, 10, 0],
                [150, 92, 0],
                [-128, 92, 0],
                [-128, 10, 0]
            ],
            'fine'
        ),
        ...Array.from({ length: 13 }, (_, index) => -118 + index * 21).map((x) =>
            stroke(
                [
                    [x, 10, 0],
                    [x, 13, 0]
                ],
                'fine'
            )
        )
    ]
})

const keys: Decal[] = Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 12 }, (_unused, key) => {
        const x = -38 + key * 6.4
        const y = -22 + row * 6
        return area(
            [
                [x, y, 4],
                [x + 4.8, y, 4],
                [x + 4.8, y + 4.4, 4],
                [x, y + 4.4, 4]
            ],
            'fine'
        )
    })
).flat()

const code: readonly (readonly [
    indent: number,
    length: number,
    ink: 'hot' | 'text' | 'line' | 'bold'
])[] = [
    [0, 18, 'hot'],
    [4, 34, 'text'],
    [4, 24, 'line'],
    [8, 30, 'text'],
    [8, 14, 'hot'],
    [4, 8, 'text'],
    [0, 26, 'bold'],
    [4, 38, 'text']
]

export function laptop(time: number): Solid[] {
    const lean = 0.3
    const typed = ((time * 9) % 260) / 1

    function screen(x: number, up: number, out = 0): Vec {
        return [
            x,
            -32 - up * Math.sin(lean) + out * Math.cos(lean),
            4 + up * Math.cos(lean) + out * Math.sin(lean)
        ]
    }

    let before = 0
    const lines = code.flatMap(([indent, length, ink], row): Decal[] => {
        const shown = Math.max(0, Math.min(length, typed - before))
        before += length
        const up = 47 - row * 5.2
        return shown > 0
            ? [
                  stroke([screen(-36 + indent, up, 2), screen(-36 + indent + shown, up, 2)], ink, {
                      width: 1.6,
                      on: [0, 1, 0.3]
                  })
              ]
            : []
    })

    return [
        box([-45, -30, 0], [90, 62, 4], {
            round: 4,
            decals: [
                ...keys,
                stroke(
                    [
                        [-13, 8, 4],
                        [13, 8, 4],
                        [13, 26, 4],
                        [-13, 26, 4],
                        [-13, 8, 4]
                    ],
                    'fine'
                )
            ]
        }),
        loft(
            [
                [screen(-45, 0), screen(45, 0), screen(45, 58), screen(-45, 58)],
                [screen(-45, 0, 2), screen(45, 0, 2), screen(45, 58, 2), screen(-45, 58, 2)]
            ],
            false,
            {
                decals: [
                    area(
                        [
                            screen(-42, 4, 2),
                            screen(42, 4, 2),
                            screen(42, 55, 2),
                            screen(-42, 55, 2)
                        ],
                        'dark',
                        { on: [0, 1, 0.3] }
                    ),
                    ...lines
                ]
            }
        )
    ]
}

export function lamp(lit: number): Solid[] {
    const base: Vec = [-148, -70, 0]
    const elbow: Vec = [-160, -78, 76]
    const head: Vec = [-112, -34, 116]
    return [
        lathe(base, [
            [0, 20],
            [4, 20],
            [6, 17]
        ]),
        lathe(
            [base[0], base[1], 6],
            [
                [0, 4],
                [5, 4]
            ],
            { sides: 14 }
        ),
        wire([[base[0], base[1], 11], elbow], 'line', { width: 3.4 }),
        wire([elbow, head], 'line', { width: 3.4 }),
        lathe(
            [elbow[0] - 3, elbow[1], elbow[2]],
            [
                [0, 4.5],
                [6, 4.5]
            ],
            { axis: [1, 0, 0], sides: 14 }
        ),
        lathe(
            head,
            [
                [-6, 5],
                [4, 7],
                [30, 21],
                [31, 21]
            ],
            {
                axis: [0.5, 0.5, -0.72],
                sides: 30,
                tone: 1.2,
                bands: [{ hot: lit * 0.9 }, { hot: lit * 0.6 }, { hot: lit }]
            }
        )
    ]
}

export function mug(time: number): Solid[] {
    const at: Vec = [14, -62, 0]
    const steam = [0, 1, 2].map((strand) =>
        wire(
            Array.from({ length: 12 }, (_, index): Vec => {
                const up = index * 3
                return [
                    at[0] -
                        4 +
                        strand * 4 +
                        Math.sin(time * 1.6 + index * 0.55 + strand * 2) * (0.8 + index * 0.24),
                    at[1],
                    30 + up
                ]
            }),
            'fine',
            { width: 1.4 }
        )
    )
    return [
        lathe(
            at,
            [
                [0, 11],
                [1, 12],
                [25, 12],
                [26, 11.4]
            ],
            {
                tone: 1.2,
                decals: [
                    ring([at[0], at[1], 26], 9.6, 'dark', { fill: true }),
                    ring([at[0], at[1], 26], 9.6, 'hot')
                ]
            }
        ),
        wire(
            Array.from({ length: 11 }, (_, index): Vec => {
                const angle = -Math.PI / 2 + (index / 10) * Math.PI
                return [at[0] + 12 + Math.cos(angle) * 8, at[1], 13 + Math.sin(angle) * 8]
            }),
            'line',
            { width: 3 }
        ),
        ...steam
    ]
}

export function plant(time: number): Solid[] {
    const at: Vec = [150, -70, 0]
    const leaves = Array.from({ length: 9 }, (_, index) => {
        const angle = (index / 9) * Math.PI * 2 + 0.3
        const reach = 20 + (index % 3) * 7
        const rise = 46 + ((index * 5) % 4) * 9
        const sway = Math.sin(time * 0.8 + index) * 1.2
        const dx = Math.cos(angle)
        const dy = Math.sin(angle)
        const root: Vec = [at[0] + dx * 3, at[1] + dy * 3, 24]
        const bend: Vec = [at[0] + dx * reach * 0.55 + sway, at[1] + dy * reach * 0.55, rise * 0.9]
        const tip: Vec = [at[0] + dx * reach + sway * 2, at[1] + dy * reach, rise - 4]
        const wide = 5.5
        return card(
            [
                root,
                [bend[0] - dy * wide, bend[1] + dx * wide, bend[2] - 6],
                [
                    (bend[0] + tip[0]) / 2 - dy * wide * 0.8,
                    (bend[1] + tip[1]) / 2 + dx * wide * 0.8,
                    rise * 0.95
                ],
                tip,
                [
                    (bend[0] + tip[0]) / 2 + dy * wide * 0.8,
                    (bend[1] + tip[1]) / 2 - dx * wide * 0.8,
                    rise * 0.95
                ],
                [bend[0] + dy * wide, bend[1] - dx * wide, bend[2] - 6]
            ],
            { tone: 1.3, decals: [stroke([root, bend, tip], 'fine')] }
        )
    })
    return [
        lathe(
            at,
            [
                [0, 11],
                [22, 15],
                [26, 15]
            ],
            { sides: 28, decals: [ring([at[0], at[1], 26], 13, 'dark', { fill: true })] }
        ),
        ...leaves
    ]
}

export const clutter: readonly Solid[] = [
    wire(
        smoothPath(
            [
                [104, -62, 0.5],
                [132, -50, 0.5],
                [122, -22, 0.5],
                [60, -16, 0.5],
                [10, -22, 0.5],
                [-12, -40, 1]
            ],
            8
        ).map(([x, y, z]): Vec => [x, y, z]),
        'text',
        { width: 1.8 }
    ),
    box([-164, 24, 0], [22, 22, 1.6], {
        hot: 0.9,
        decals: [
            stroke(
                [
                    [-160, 31, 1.6],
                    [-147, 31, 1.6]
                ],
                'dark',
                { width: 1.4 }
            ),
            stroke(
                [
                    [-160, 37, 1.6],
                    [-151, 37, 1.6]
                ],
                'dark',
                { width: 1.4 }
            )
        ]
    }),
    box([-162, 54, 0], [22, 22, 1.6], {
        tone: 2,
        decals: [
            stroke(
                [
                    [-158, 61, 1.6],
                    [-145, 61, 1.6]
                ],
                'text'
            ),
            stroke(
                [
                    [-158, 67, 1.6],
                    [-149, 67, 1.6]
                ],
                'text'
            )
        ]
    })
]
