import { useRef, useState } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

const dots = Array.from({ length: 57 * 29 }, (_, i) => {
    const x = (i % 57) - 28
    const y = Math.floor(i / 57) - 14
    const a = x < 0 ? x + 36 : x
    const ring = Math.hypot(x / 6, y / 9)
    const digit =
        Math.abs(x) < 9
            ? ring > 0.62 && ring < 1.23
            : (a >= 19 && a <= 22 && Math.abs(y) <= 10) ||
              (a >= 11 && a <= 25 && y >= 1 && y <= 4) ||
              (a >= 11 && a <= 20 && y <= 2 && y >= -10 && Math.abs(a + y * 0.73 - 13) < 2)
    return {
        x: x * 10,
        y: y * 10,
        r: digit ? 4.3 : 1,
        dx: Math.sin(i * 73) * 70,
        dy: Math.cos(i * 31) * 72
    }
})

export function Scatter() {
    const [spread, setSpread] = useState(0)
    const still = useReducedMotion()
    const previous = useRef<SVGCircleElement[]>([])
    function clear() {
        for (const dot of previous.current) dot.style.removeProperty('transform')
        previous.current = []
    }
    return (
        <div className='px-4 pb-5'>
            <svg
                viewBox='-320 -206 640 412'
                className='mx-auto w-full max-w-[min(74svh,640px)] cursor-crosshair touch-pan-y'
                onPointerLeave={clear}
                onPointerCancel={clear}
                onPointerUp={(e) => {
                    if (e.pointerType === 'touch') clear()
                }}
                onPointerMove={(event) => {
                    if (still) return
                    const svg = event.currentTarget
                    const box = svg.getBoundingClientRect()
                    const x = ((event.clientX - box.left) / box.width - 0.5) * 640
                    const y = ((event.clientY - box.top) / box.height - 0.5) * 412
                    clear()
                    const nodes = svg.lastElementChild!.children
                    dots.forEach((dot, i) => {
                        const dx = dot.x + (dot.dx * spread) / 100 - x
                        const dy = dot.y + (dot.dy * spread) / 100 - y
                        if (Math.abs(dx) > 95 || Math.abs(dy) > 95) return
                        const d = Math.hypot(dx, dy)
                        if (d >= 95) return
                        const f = (56 * (1 - d / 95) ** 2) / Math.max(1, d)
                        const node = nodes[i] as SVGCircleElement
                        node.style.transform = `translate(${dx * f}px,${dy * f}px)`
                        previous.current.push(node)
                    })
                }}
            >
                <title>Move through the dots to displace the 404</title>
                <g className='pointer-events-none' fill='currentColor'>
                    {dots.map(({ x, y, r, dx, dy }, i) => (
                        <circle
                            key={i}
                            cx={x + (dx * spread) / 100}
                            cy={y + (dy * spread) / 100}
                            r={r}
                            opacity={r === 1 ? 0.26 : 1}
                            className='motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out'
                        />
                    ))}
                </g>
            </svg>
            <label className='mx-auto flex max-w-xs items-center gap-4 font-mono text-xs text-muted-foreground'>
                Scatter
                <input
                    type='range'
                    className='h-10 min-w-0 flex-1 cursor-ew-resize accent-foreground'
                    value={spread}
                    onChange={(e) => {
                        clear()
                        setSpread(+e.target.value)
                    }}
                />
                <output className='w-9 text-right'>{spread}%</output>
            </label>
        </div>
    )
}
