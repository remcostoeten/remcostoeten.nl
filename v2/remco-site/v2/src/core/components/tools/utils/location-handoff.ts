import type { ToolSlug } from '../constants/tools'

const HANDOFF_KEY = 'misc-tools:location-handoff'
const MAX_AGE_MS = 5 * 60_000

export const LOCATION_RECEIVERS = [
    'hemelsbreed',
    'coordinate-marker'
] as const satisfies readonly ToolSlug[]

export type LocationReceiver = (typeof LOCATION_RECEIVERS)[number]

export type LocationPoint = {
    id: string
    lat: number
    lng: number
    label: string
}

type LocationHandoff = {
    target: LocationReceiver
    points: LocationPoint[]
    createdAt: number
}

function isPoint(value: unknown): value is LocationPoint {
    const point = value as LocationPoint | null
    return (
        !!point &&
        typeof point.id === 'string' &&
        typeof point.label === 'string' &&
        Number.isFinite(point.lat) &&
        Number.isFinite(point.lng)
    )
}

/**
 * @name stageLocations
 * @description Stages points for another tool to pick up. The receiver drains the payload on mount, so navigate to `/tools/<target>` right after calling this.
 * @example stageLocations(target, points)
 */
export function stageLocations(target: LocationReceiver, points: LocationPoint[]) {
    if (typeof window === 'undefined' || points.length === 0) return
    const handoff: LocationHandoff = {
        target,
        points,
        createdAt: Date.now()
    }
    try {
        window.sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(handoff))
    } catch (error) {
        console.warn('Could not stage locations for handoff', error)
    }
}

/**
 * @name consumeLocations
 * @description Returns points staged for this tool and clears them, so a refresh does not re-import. Ignores payloads meant for another tool, or ones left to go stale.
 * @example consumeLocations(target)
 */
export function consumeLocations(target: LocationReceiver): LocationPoint[] {
    if (typeof window === 'undefined') return []
    try {
        const raw = window.sessionStorage.getItem(HANDOFF_KEY)
        if (!raw) return []

        const handoff = JSON.parse(raw) as LocationHandoff
        if (handoff?.target !== target) return []

        window.sessionStorage.removeItem(HANDOFF_KEY)

        if (Date.now() - Number(handoff.createdAt) > MAX_AGE_MS) return []
        if (!Array.isArray(handoff.points)) return []

        return handoff.points.filter(isPoint)
    } catch {
        return []
    }
}
