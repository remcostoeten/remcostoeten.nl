import { face, project, type Vec } from './iso'

type BoxProps = {
    at: Vec
    size: Vec
    className?: string
}

export function Box({ at: [x, y, z], size: [w, d, h], className = '' }: BoxProps) {
    return (
        <g className={className}>
            <path
                className='ob-left'
                d={face([
                    [x, y + d, z],
                    [x + w, y + d, z],
                    [x + w, y + d, z + h],
                    [x, y + d, z + h]
                ])}
            />
            <path
                className='ob-right'
                d={face([
                    [x + w, y, z],
                    [x + w, y + d, z],
                    [x + w, y + d, z + h],
                    [x + w, y, z + h]
                ])}
            />
            <path
                className='ob-top'
                d={face([
                    [x, y, z + h],
                    [x + w, y, z + h],
                    [x + w, y + d, z + h],
                    [x, y + d, z + h]
                ])}
            />
        </g>
    )
}

type DiscProps = {
    at: Vec
    radius: number
    height: number
    className?: string
}

export function Disc({ at, radius, height, className = '' }: DiscProps) {
    const [cx, cy] = project(at)
    const rx = radius * 1.2247
    const ry = radius * 0.7071
    return (
        <g className={className}>
            <path
                className='ob-left'
                d={`M${cx - rx} ${cy - height}V${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}V${cy - height}Z`}
            />
            <ellipse className='ob-top' cx={cx} cy={cy - height} rx={rx} ry={ry} />
        </g>
    )
}

export function Shadow({ cy, rx }: { cy: number; rx: number }) {
    return <ellipse className='ob-shadow' cx='0' cy={cy} rx={rx} ry={rx * 0.3} />
}
