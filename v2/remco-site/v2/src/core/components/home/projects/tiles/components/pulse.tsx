import activityData from '../data/activity.json'

const WIDTH = 280
const HEIGHT = 120
const FLOOR = 22
const POINTS = 80

const activity = new Map(Object.entries(activityData))

function smooth(counts: readonly number[]) {
    const spread = Math.max(0.8, counts.length / 18)
    return Array.from({ length: POINTS }, (_, point) => {
        const center = (point / (POINTS - 1)) * (counts.length - 1)
        const weights = counts.map((_, week) => Math.exp(-(((week - center) / spread) ** 2) / 2))
        const total = weights.reduce((sum, weight) => sum + weight, 0)
        return counts.reduce((sum, count, week) => sum + count * weights[week], 0) / total
    })
}

function curve(slug: string) {
    const weeks = activity.get(slug)?.weeks ?? []
    const counts = smooth(
        weeks.slice(
            Math.max(
                0,
                weeks.findIndex((count) => count > 0)
            )
        )
    )
    const peak = Math.max(...counts)
    const points = counts.map((count, index) => ({
        x: (index / (counts.length - 1)) * WIDTH,
        y: HEIGHT - FLOOR - Math.sqrt(count / peak) * (HEIGHT - FLOOR - 8)
    }))
    return `M${points.map(({ x, y }) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
}

type Props = {
    slug: string
}

export function Pulse({ slug }: Props) {
    const path = curve(slug)
    return (
        <svg
            aria-hidden='true'
            className='absolute inset-x-0 bottom-0 h-[62%] w-full text-foreground'
            fill='none'
            preserveAspectRatio='none'
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        >
            <defs>
                <linearGradient id={`pulse-${slug}`} x1='0' x2='0' y1='0' y2='1'>
                    <stop offset='0' stopColor='currentColor' stopOpacity='0.09' />
                    <stop offset='1' stopColor='currentColor' stopOpacity='0' />
                </linearGradient>
            </defs>
            <path d={`${path}V${HEIGHT}H0Z`} fill={`url(#pulse-${slug})`} />
            <path
                className='stroke-foreground/16 transition-[stroke] duration-200 group-hover/object:stroke-foreground/32'
                d={path}
                vectorEffect='non-scaling-stroke'
            />
        </svg>
    )
}
