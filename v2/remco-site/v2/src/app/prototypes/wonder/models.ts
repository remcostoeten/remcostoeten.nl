import { clamp, ease, mix, wire, type Decal, type Solid, type Vec } from './engine'
import { area, box, lathe, ring, roundedRect, smoothPath, stroke } from './shapes'

const FRONT: Vec = [0, 1, 0]
const BACK: Vec = [0, -1, 0]
const RIGHT: Vec = [1, 0, 0]
const LEFT: Vec = [-1, 0, 0]

function span(time: number, from: number, to: number) {
    return clamp((time - from) / (to - from))
}

export function plinth(): Solid {
    return box([-78, -78, -7], [156, 156, 7], {
        round: 16,
        tone: 0.5,
        decals: [
            stroke([...roundedRect(-70, -70, 140, 140, 11, 0), [70, 59, 0]], 'fine', {
                dash: [2, 4]
            }),
            ...[-35, 0, 35].flatMap((value) =>
                [-35, 0, 35].map((other) =>
                    stroke(
                        [
                            [value - 1.5, other, 0],
                            [value + 1.5, other, 0]
                        ],
                        'fine'
                    )
                )
            )
        ]
    })
}

const cursive: readonly (readonly [number, number])[] = [
    [0, 0],
    [0.45, 0.6],
    [0.72, 1.05],
    [0.68, 0.7],
    [0.92, 0.35],
    [0.78, 0.02],
    [0.45, 0.08],
    [1.05, 0.12],
    [1.42, 0.8],
    [1.68, 1.7],
    [1.56, 2],
    [1.4, 1.6],
    [1.38, 0.8],
    [1.36, 0],
    [1.48, 0.6],
    [1.78, 1],
    [1.98, 0.82],
    [1.76, 0.55],
    [1.56, 0.5],
    [1.8, 0.28],
    [2.05, 0.02],
    [2.36, 0.2],
    [2.62, 0.75],
    [2.74, 1.12],
    [2.84, 0.9],
    [3.1, 0.9],
    [3.06, 0.45],
    [3.16, 0.06],
    [3.42, 0.1],
    [3.7, 0.55],
    [3.84, 1],
    [3.8, 0.4],
    [3.94, 0.03],
    [4.2, 0.18],
    [4.44, 0.6],
    [4.55, 1],
    [4.48, 0.4],
    [4.65, 0.04],
    [4.95, 0.16],
    [5.18, 0.6],
    [5.26, 1],
    [5.2, 0.4],
    [5.36, 0.03],
    [5.58, 0.18],
    [5.8, 0.6],
    [5.9, 1],
    [5.84, 0.4],
    [6, 0.04],
    [6.28, 0.16],
    [6.46, 0.6],
    [6.52, 0.95],
    [6.48, 0.4],
    [6.68, 0.04],
    [6.98, 0.2],
    [7.16, 0.7],
    [7.12, 1.02],
    [7.5, 0.86]
]

const SHEET = 16

const handwriting = smoothPath(cursive, 7).map(([x, y]): Vec => [
    -38 + x * 10.4,
    31 - y * 11,
    SHEET
])

const pageLines = [5, 7, 9, 11, 13].flatMap((z): Decal[] => [
    stroke(
        [
            [-52, 42, z],
            [52, 42, z]
        ],
        'fine',
        { on: FRONT }
    ),
    stroke(
        [
            [-52, -42, z],
            [52, -42, z]
        ],
        'fine',
        { on: BACK }
    ),
    stroke(
        [
            [56, -38, z],
            [56, 38, z]
        ],
        'fine',
        { on: RIGHT }
    )
])

const notebook: readonly Solid[] = [
    box([-60, -46, 0], [120, 92, 3], { round: 6, layer: 0 }),
    box([-56, -42, 3], [112, 84, 11.6], { round: 3, layer: 1, decals: pageLines }),
    ...[-32, -14, 4].map((y, index) =>
        box([56.2, y, 8 - index * 2], [7, 13, 1.2], {
            hot: index === 1 ? 1 : 0,
            layer: 1,
            tone: 1.4
        })
    )
]

const coil: readonly Solid[] = Array.from({ length: 11 }, (_, index) =>
    wire(
        Array.from({ length: 15 }, (_point, step): Vec => {
            const angle = -0.5 + (step / 14) * (Math.PI + 1.3)
            return [
                -56 + Math.cos(angle) * 6,
                -36 + index * 7.2 + step * 0.12,
                13 + Math.sin(angle) * 7
            ]
        }),
        'line',
        { width: 1.5, layer: 2 }
    )
)

const sheetText: readonly Decal[] = [
    stroke(
        [
            [-40, -31, SHEET],
            [8, -31, SHEET]
        ],
        'bold',
        { width: 3.6 }
    ),
    stroke(
        [
            [-40, -22, SHEET],
            [-14, -22, SHEET]
        ],
        'text',
        { width: 1.4 }
    ),
    ...[-11, -2, 7].flatMap((y, index): Decal[] => [
        stroke(
            [
                [-40, y - 2.6, SHEET],
                [-34.8, y - 2.6, SHEET],
                [-34.8, y + 2.6, SHEET],
                [-40, y + 2.6, SHEET],
                [-40, y - 2.6, SHEET]
            ],
            index < 2 ? 'line' : 'text'
        ),
        ...(index < 2
            ? [
                  stroke(
                      [
                          [-39, y, SHEET],
                          [-37.6, y + 1.6, SHEET],
                          [-34, y - 3, SHEET]
                      ],
                      'hot',
                      { width: 1.3 }
                  )
              ]
            : []),
        stroke(
            [
                [-29, y, SHEET],
                [[22, 38, 12][index], y, SHEET]
            ],
            index < 2 ? 'fine' : 'text',
            { width: 1.8 }
        )
    ]),
    ...[-34, -27, -20].map((y) =>
        stroke(
            [
                [34, y, SHEET],
                [46, y, SHEET]
            ],
            'fine'
        )
    )
]

export function skriuwModel(time: number): Solid[] {
    const beat = (time / 9) % 1
    const fading = beat > 0.93
    const progress = beat < 0.5 ? span(beat, 0.04, 0.48) : 1
    const count = Math.max(2, Math.round(progress * (handwriting.length - 1)))
    const lift = ease(span(beat, 0.5, 0.56)) * (1 - ease(span(beat, 0.94, 1)))
    const tip = handwriting[Math.min(count, handwriting.length - 1)]
    const home = ease(span(beat, 0.9, 1))
    const first = handwriting[0]
    const at: Vec = [
        mix(tip[0] + lift * 4, first[0], home),
        mix(tip[1] + lift * 3, first[1], home),
        SHEET + 0.4 + lift * 9 + Math.sin(home * Math.PI) * 8
    ]
    return [
        ...notebook,
        box([-56, -42, 14.8], [112, 84, SHEET - 14.8], {
            round: 3,
            layer: 2,
            tone: 1.15,
            decals: [
                ...sheetText,
                stroke(handwriting.slice(0, count), fading ? 'text' : 'hot', { width: 1.7 }),
                ...(progress === 1 ? [ring([3.1, 14.5, SHEET], 0.7, 'hot', { fill: true })] : [])
            ]
        }),
        ...coil,
        lathe(
            at,
            [
                [0, 0.2],
                [4, 1.2],
                [14, 4.2],
                [72, 4.2],
                [73, 4.7],
                [79, 4.7],
                [80, 4.2],
                [87, 4.2],
                [89, 3]
            ],
            {
                axis: [0.5, -0.36, 1],
                sides: 6,
                smooth: false,
                layer: 3,
                bands: [
                    { hot: 1 },
                    { tone: 2.2 },
                    { tone: 1 },
                    { tone: 2 },
                    { tone: 2 },
                    { tone: 2 },
                    { hot: 0.9 },
                    { hot: 0.9 }
                ]
            }
        )
    ]
}

const SIDES = 40

function around(angle: number, radius: number, z: number): Vec {
    return [Math.cos(angle) * radius, Math.sin(angle) * radius, z]
}

function discDecals(base: number, time: number, index: number): Decal[] {
    const flat = 46 * Math.cos(Math.PI / SIDES)
    const marks: Decal[] = []
    for (let side = 0; side < SIDES; side += 1) {
        const angle = ((side + 1) / SIDES) * Math.PI * 2
        const on = around(angle, 1, 0)
        if (side % 10 > 5)
            marks.push(
                stroke([around(angle, flat, base + 5), around(angle, flat, base + 13)], 'fine', {
                    on,
                    width: 1.3
                })
            )
        if (side % 10 < 3) {
            const [cx, cy, cz] = around(angle, flat, base + 9)
            const busy = side % 10 === 0 || Math.sin(time * (3 + side) + index * 2) > 0.55
            marks.push(
                area(
                    Array.from({ length: 12 }, (_, step): Vec => {
                        const turn = (step / 12) * Math.PI * 2
                        const wide = Math.cos(turn) * 1.5
                        return [
                            cx - Math.sin(angle) * wide,
                            cy + Math.cos(angle) * wide,
                            cz + Math.sin(turn) * 1.5
                        ]
                    }),
                    busy ? 'hot' : 'text',
                    { on }
                )
            )
        }
    }
    return marks
}

const cells = [-21, -11, -1, 9, 19].flatMap((y, row) =>
    [8, 34, 58, 80].map((x, column) => ({ x, y, row, length: 8 + ((row * 5 + column * 7) % 9) }))
)

export function doraModel(time: number): Solid[] {
    const beat = (time / 8) % 1
    const closed = ease(span(beat, 0.42, 0.56)) * (1 - ease(span(beat, 0.62, 0.8)))
    const x = -closed * 36
    const row = Math.floor(time / 8) % 4
    const top = 53
    return [
        lathe(
            [0, 0, 0],
            [
                [0, 49],
                [3, 49],
                [4, 47]
            ],
            { sides: SIDES, layer: 0, tone: 0.8 }
        ),
        lathe(
            [0, 0, 4],
            [
                [0, 45],
                [1, 46],
                [19, 46],
                [20, 45]
            ],
            {
                sides: SIDES,
                layer: 0,
                decals: discDecals(4, time, 0)
            }
        ),
        lathe(
            [0, 0, 28.5],
            [
                [0, 45],
                [1, 46],
                [19, 46],
                [20, 45]
            ],
            {
                sides: SIDES,
                layer: 1,
                decals: discDecals(28.5, time, 1)
            }
        ),
        box([x, -27, 50.4], [98, 54, top - 50.4], {
            round: 2,
            layer: 2,
            tone: 1.1,
            decals: [
                area(
                    [
                        [x, -26.6, top],
                        [x + 97.6, -26.6, top],
                        [x + 97.6, -16, top],
                        [x, -16, top]
                    ],
                    'fine'
                ),
                area(
                    [
                        [x, -16 + row * 10, top],
                        [x + 97.8, -16 + row * 10, top],
                        [x + 97.8, -6 + row * 10, top],
                        [x, -6 + row * 10, top]
                    ],
                    'hot'
                ),
                ...[-16, -6, 4, 14].map((y) =>
                    stroke(
                        [
                            [x, y, top],
                            [x + 98, y, top]
                        ],
                        'fine'
                    )
                ),
                ...[30, 54, 76].map((line) =>
                    stroke(
                        [
                            [x + line, -27, top],
                            [x + line, 27, top]
                        ],
                        'fine'
                    )
                ),
                ...cells.map((cell) =>
                    stroke(
                        [
                            [x + cell.x - 4, cell.y, top],
                            [x + cell.x - 4 + cell.length, cell.y, top]
                        ],
                        cell.row === 0 || cell.row === row + 1 ? 'bold' : 'text',
                        { width: 1.7 }
                    )
                )
            ]
        }),
        lathe(
            [0, 0, 54.5 + closed * 7],
            [
                [0, 45],
                [1, 46],
                [19, 46],
                [20, 45]
            ],
            {
                sides: SIDES,
                layer: 3,
                decals: [
                    ...discDecals(54.5 + closed * 7, time, 2),
                    ring([0, 0, 74.5 + closed * 7], 38, 'fine'),
                    ring([0, 0, 74.5 + closed * 7], 12, 'text', { width: 1.2 }),
                    ...[0, 1, 2, 3, 4, 5].map((bolt) =>
                        ring(
                            [...around((bolt / 6) * Math.PI * 2, 31, 74.5 + closed * 7)] as [
                                number,
                                number,
                                number
                            ],
                            1.6,
                            'text'
                        )
                    ),
                    area(
                        [
                            [-4, -4, 74.5 + closed * 7],
                            [4, -4, 74.5 + closed * 7],
                            [4, 4, 74.5 + closed * 7],
                            [-4, 4, 74.5 + closed * 7]
                        ],
                        'hot'
                    )
                ]
            }
        )
    ]
}

const TILE = 5
const visits = [13, 22, 18, 33, 28, 44, 62]

const trail = Array.from({ length: 10 }, (_, index) => {
    const t = index / 9
    return {
        x: -54 + t * 104,
        y: 48 - t * 26 - Math.sin(t * Math.PI) * 20,
        heading: -0.25 - Math.cos(t * Math.PI) * 0.55,
        side: index % 2 === 0 ? 1 : -1
    }
})

function footprint({ x, y, heading, side }: (typeof trail)[number], ink: 'hot' | 'print'): Decal[] {
    const cos = Math.cos(heading)
    const sin = Math.sin(heading)

    function oval(center: number, length: number, width: number): Decal {
        return area(
            Array.from({ length: 18 }, (_, step): Vec => {
                const angle = (step / 18) * Math.PI * 2
                const along = center + Math.cos(angle) * length
                const across = side * 6 + Math.sin(angle) * width * (1 + 0.2 * Math.cos(angle))
                return [x + along * cos - across * sin, y + along * sin + across * cos, TILE]
            }),
            ink
        )
    }

    return [oval(3.6, 6.2, 3.1), oval(-7.2, 2.9, 2.5)]
}

const tileGrid: readonly Decal[] = [-44, -22, 0, 22, 44].flatMap((value) => [
    stroke(
        [
            [value, -62, TILE],
            [value, 62, TILE]
        ],
        'fine',
        { dash: [1.5, 4] }
    ),
    stroke(
        [
            [-66, value, TILE],
            [66, value, TILE]
        ],
        'fine',
        { dash: [1.5, 4] }
    )
])

function column(x: number, height: number, hot: boolean): Solid {
    const y = -54
    const size = 12
    const ticks = Math.floor(height / 9)
    return box([x, y, TILE], [size, size, height], {
        layer: 2,
        hot: hot ? 0.85 : 0,
        tone: 1.1,
        decals: Array.from({ length: ticks }, (_, index) => TILE + (index + 1) * 9).flatMap((z) => [
            stroke(
                [
                    [x, y + size, z],
                    [x + size, y + size, z]
                ],
                hot ? 'hot' : 'fine',
                { on: FRONT }
            ),
            stroke(
                [
                    [x + size, y, z],
                    [x + size, y + size, z]
                ],
                hot ? 'hot' : 'fine',
                { on: RIGHT }
            ),
            stroke(
                [
                    [x, y, z],
                    [x, y + size, z]
                ],
                'fine',
                { on: LEFT }
            ),
            stroke(
                [
                    [x, y, z],
                    [x + size, y, z]
                ],
                'fine',
                { on: BACK }
            )
        ])
    })
}

export function spoarModel(time: number): Solid[] {
    const beat = ((time + 4.5) / 9) % 1
    const gone = ease(span(beat, 0.9, 1))
    const walked = span(beat, 0.02, 0.48) * trail.length
    const prints = trail.flatMap((step, index) =>
        walked > index && beat < 0.9 + index * 0.01
            ? footprint(step, index === trail.length - 1 ? 'hot' : 'print')
            : []
    )
    const heights = visits.map((height, index) => {
        const grown = ease(span(beat, 0.05 + index * 0.06, 0.16 + index * 0.06)) * (1 - gone)
        return height * mix(0.3, 1, grown)
    })
    const tops = heights.map((height, index): Vec => [
        -57 + index * 17.6 + 6,
        -48,
        TILE + height + 10
    ])
    const pin = 1 - gone
    const bounce = Math.abs(Math.sin(time * 2)) * 4
    const arrived = ease(span(beat, 0.46, 0.52)) * pin
    return [
        box([-66, -62, 0], [132, 124, TILE], {
            round: 5,
            layer: 1,
            tone: 0.9,
            decals: [...tileGrid, ...prints]
        }),
        ...heights.map((height, index) =>
            column(-57 + index * 17.6, height, index === visits.length - 1)
        ),
        wire(tops, 'hot', { width: 1.2, dash: [3, 3], layer: 2 }),
        ...tops.map((top, index) =>
            lathe(
                [top[0], top[1], top[2] - 1.6],
                [
                    [0, 0.4],
                    [1.6, 2],
                    [3.2, 0.4]
                ],
                {
                    sides: 8,
                    layer: 2,
                    hot: index === tops.length - 1 ? 1 : 0,
                    tone: 2.4
                }
            )
        ),
        ...(arrived > 0.02
            ? [
                  lathe(
                      [51, 16, TILE + 2 + bounce],
                      [
                          [0, 0.3],
                          [15 * arrived, 5.8 * arrived],
                          [19 * arrived, 7.2 * arrived],
                          [23 * arrived, 6.4 * arrived],
                          [27 * arrived, 1.6]
                      ],
                      {
                          sides: 20,
                          layer: 2,
                          soft: true,
                          hot: 0.95
                      }
                  )
              ]
            : [])
    ]
}

export function spoarBase(): Solid {
    return box([-70, -66, -9], [140, 132, 8], { round: 6, layer: 0, tone: 0.7 })
}

const GLASS = 38

const stripes: readonly Decal[] = (['hot', 'bold', 'text', 'fine'] as const).map((ink, index) =>
    area(
        [
            [-9 + index * 5, 18, 22.5],
            [-5 + index * 5, 18, 22.5],
            [-5 + index * 5, 18, 71],
            [-9 + index * 5, 18, 71]
        ],
        ink,
        { on: FRONT }
    )
)

const grips: readonly Decal[] = Array.from({ length: 9 }, (_, index) => 27 + index * 3).flatMap(
    (z) => [
        stroke(
            [
                [25, 18, z],
                [37, 18, z]
            ],
            'fine',
            { on: FRONT, width: 1.2 }
        ),
        stroke(
            [
                [44, -16, z],
                [44, 10, z]
            ],
            'fine',
            { on: RIGHT, width: 1.2 }
        ),
        stroke(
            [
                [-44, -16, z],
                [-44, 10, z]
            ],
            'fine',
            { on: LEFT, width: 1.2 }
        )
    ]
)

const cameraBody: readonly Solid[] = [
    box([-48, -28, 0], [96, 48, 22], {
        round: 5,
        layer: 0,
        decals: [
            area(
                [
                    [-35, 20, 8],
                    [35, 20, 8],
                    [35, 20, 11.5],
                    [-35, 20, 11.5]
                ],
                'dark',
                { on: FRONT }
            ),
            stroke(
                [
                    [-40, 20, 16],
                    [40, 20, 16]
                ],
                'fine',
                { on: FRONT }
            ),
            ...[0, 1, 2, 3].map((index) =>
                ring([32 + index * 3, 20, 4.5], 0.8, 'text', {
                    on: FRONT,
                    upright: true,
                    fill: true
                })
            )
        ]
    }),
    box([-44, -24, 22], [88, 42, 50], {
        round: 5,
        layer: 1,
        decals: [
            ...stripes,
            ...grips,
            area(
                [
                    [-26, -24, 34],
                    [26, -24, 34],
                    [26, -24, 62],
                    [-26, -24, 62]
                ],
                'dark',
                { on: BACK }
            ),
            stroke(
                [
                    [-20, -24, 54],
                    [4, -24, 54]
                ],
                'text',
                { on: BACK, width: 2 }
            ),
            stroke(
                [
                    [-20, -24, 46],
                    [14, -24, 46]
                ],
                'fine',
                { on: BACK, width: 2 }
            )
        ]
    }),
    lathe(
        [0, 18, 46],
        [
            [0, 22],
            [3, 23],
            [5, 22]
        ],
        { axis: FRONT, layer: 1 }
    ),
    lathe(
        [0, 23, 46],
        [
            [0, 18],
            [7, 18],
            [8, 17]
        ],
        { axis: FRONT, layer: 1, sides: 32, smooth: false, tone: 0.9 }
    ),
    lathe(
        [0, 31, 46],
        [
            [0, 14.5],
            [6, 14.5],
            [7, 13]
        ],
        {
            axis: FRONT,
            layer: 1,
            tone: 0.7,
            decals: [
                { ...ring([0, GLASS, 46], 12, 'dark', { on: FRONT, upright: true, fill: true }) },
                ring([0, GLASS, 46], 9, 'text', { on: FRONT, upright: true }),
                ring([0, GLASS, 46], 5.5, 'line', { on: FRONT, upright: true }),
                ring([0, GLASS, 46], 2.4, 'hot', { on: FRONT, upright: true, fill: true }),
                ring([0, GLASS, 46], 10.4, 'bold', {
                    on: FRONT,
                    upright: true,
                    from: 0.3,
                    to: 0.45,
                    width: 1.6
                })
            ]
        }
    ),
    box([-40, -20, 72], [80, 34, 5], { round: 4, layer: 2, tone: 1.1 }),
    box([-13, -13, 77], [26, 20, 7], {
        round: 2,
        layer: 2,
        decals: [
            area(
                [
                    [-9, 7, 78.5],
                    [9, 7, 78.5],
                    [9, 7, 82.5],
                    [-9, 7, 82.5]
                ],
                'dark',
                { on: FRONT }
            )
        ]
    }),
    lathe(
        [-28, -3, 77],
        [
            [0, 7],
            [5, 7],
            [6, 6]
        ],
        {
            sides: 22,
            smooth: false,
            layer: 2,
            tone: 1.2,
            decals: [
                stroke(
                    [
                        [-28, -3, 83],
                        [-24, 0, 83]
                    ],
                    'hot',
                    { width: 1.6 }
                )
            ]
        }
    ),
    box([20, 18.2, 57], [15, 4, 10], {
        layer: 1,
        round: 1.5,
        decals: [
            area(
                [
                    [22, 22.2, 59],
                    [33, 22.2, 59],
                    [33, 22.2, 65],
                    [22, 22.2, 65]
                ],
                'dark',
                { on: FRONT }
            ),
            stroke(
                [
                    [24, 22.2, 64],
                    [27, 22.2, 64]
                ],
                'bold',
                { on: FRONT }
            )
        ]
    })
]

const strap = smoothPath(
    [
        [-44, -8, 62],
        [-60, -14, 52],
        [-68, -34, 22],
        [-54, -56, 4],
        [-14, -64, 2],
        [30, -62, 2],
        [60, -50, 4],
        [68, -30, 24],
        [60, -12, 54],
        [44, -8, 62]
    ],
    8
).map(([x, y, z]): Vec => [x, y, z])

function photoDecals(reach: number): Decal[] {
    const z = 10.4
    const shift = reach - 62
    const marks: Decal[] = [
        area(
            [
                [-25, 25, z],
                [25, 25, z],
                [25, 66, z],
                [-25, 66, z]
            ],
            'dark'
        ),
        stroke(
            [
                [-25, 31, z],
                [25, 31, z]
            ],
            'fine'
        ),
        ...[0, 1, 2].map((index) =>
            ring([-21 + index * 4, 28, z], 1, index === 0 ? 'hot' : 'text', { fill: true })
        ),
        ...[38, 44, 50, 56].map((y, index) =>
            stroke(
                [
                    [-19, y, z],
                    [[4, 12, -3, 8][index], y, z]
                ],
                index === 0 ? 'line' : 'text',
                { width: 1.7 }
            )
        ),
        stroke(
            [
                [-22, 41, z],
                [15, 41, z],
                [15, 59, z],
                [-22, 59, z],
                [-22, 41, z]
            ],
            'hot',
            { width: 1.4 }
        ),
        ...[
            [-22, 41],
            [15, 41],
            [15, 59],
            [-22, 59]
        ].map(([x, y]) =>
            area(
                [
                    [x - 1.4, y - 1.4, z],
                    [x + 1.4, y - 1.4, z],
                    [x + 1.4, y + 1.4, z],
                    [x - 1.4, y + 1.4, z]
                ],
                'bold'
            )
        ),
        stroke(
            [
                [22, 35, z],
                [17, 40, z]
            ],
            'hot',
            { width: 1.6 }
        ),
        stroke(
            [
                [17.5, 36, z],
                [17, 40, z],
                [21, 40, z]
            ],
            'hot',
            { width: 1.6 }
        )
    ]
    return marks.map((mark) => ({
        ...mark,
        points: mark.points.map(([x, y, depth]): Vec => [x, Math.max(20.4, y + shift), depth])
    }))
}

export function kiekjeModel(time: number): Solid[] {
    const beat = ((time + 5) / 8) % 1
    const flash = span(beat, 0.16, 0.18) * (1 - ease(span(beat, 0.18, 0.28)))
    const press = span(beat, 0.11, 0.14) * (1 - span(beat, 0.2, 0.25))
    const reach =
        beat < 0.1 ? 62 * (1 - ease(span(beat, 0.02, 0.1))) : 62 * ease(span(beat, 0.26, 0.56))
    const burst = 4 + flash * 12
    return [
        ...cameraBody,
        box([-38, 18.2, 56], [16, 4, 12], {
            layer: 1,
            round: 1.5,
            tone: 1.8 + flash * 6,
            hot: flash,
            decals: [-34, -30, -26].map((x) =>
                stroke(
                    [
                        [x, 22.2, 58],
                        [x, 22.2, 66]
                    ],
                    'text',
                    { on: FRONT }
                )
            )
        }),
        lathe(
            [28, -3, 77 - press * 1.8],
            [
                [0, 6],
                [3, 6],
                [4, 5]
            ],
            { layer: 2, hot: 1 }
        ),
        wire(strap, 'line', { width: 2, layer: 1 }),
        ...(reach > 1
            ? [
                  box([-31, 20.3, 9.4], [62, reach, 1], {
                      layer: 0,
                      tone: 2.1,
                      decals: photoDecals(reach)
                  })
              ]
            : []),
        ...(flash > 0.05
            ? Array.from({ length: 7 }, (_, index) => {
                  const angle = (index / 7) * Math.PI * 2
                  return wire(
                      [
                          [-30 + Math.cos(angle) * burst, 24, 62 + Math.sin(angle) * burst],
                          [
                              -30 + Math.cos(angle) * burst * 1.9,
                              26,
                              62 + Math.sin(angle) * burst * 1.9
                          ]
                      ],
                      'hot',
                      { width: 1.8, layer: 1 }
                  )
              })
            : [])
    ]
}
