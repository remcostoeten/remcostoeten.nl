import type { LocationPoint } from './location-handoff'
import type { GeocodedAddress } from './reverse-geocode'

export const SAVED_LOCATIONS_KEY = 'misc-tools:coordinates'
export const LOCATIONS_CHANGED_EVENT = 'misc-tools:locations-changed'

export type SavedLocation = GeocodedAddress & {
    id: string
    lat: number
    lng: number
    createdAt: number
}

type RawLocation = Partial<Record<keyof SavedLocation, unknown>>

function asString(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function normalise(raw: RawLocation): SavedLocation | null {
    const lat = Number(raw?.lat)
    const lng = Number(raw?.lng)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null

    const createdAt = Number(raw?.createdAt)

    return {
        id: asString(raw?.id) ?? `${lat},${lng}`,
        lat,
        lng,
        createdAt: Number.isFinite(createdAt) ? createdAt : 0,
        address: asString(raw?.address),
        street: asString(raw?.street),
        houseNumber: asString(raw?.houseNumber),
        postcode: asString(raw?.postcode),
        city: asString(raw?.city),
        region: asString(raw?.region),
        country: asString(raw?.country)
    }
}

export function newLocationId(): string {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID()
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/**
 * @name locationLabel
 * @description Human-readable name for a location, falling back through address parts down to raw coordinates. Shared so every tool labels the same pin identically.
 * @example locationLabel(location)
 */
export function locationLabel(location: Omit<SavedLocation, 'id' | 'createdAt'>): string {
    const street = [location.street, location.houseNumber].filter(Boolean).join(' ')
    const city = location.city

    if (street && city) return `${street}, ${city}`
    if (city) return location.country ? `${city}, ${location.country}` : city
    if (street) return street
    if (location.address) return location.address.split(',')[0].trim()
    return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
}

/**
 * @name toLocationPoints
 * @description Strips a saved pin down to the shape other tools consume.
 * @example toLocationPoints(locations)
 */
export function toLocationPoints(locations: SavedLocation[]): LocationPoint[] {
    return locations.map((location) => ({
        id: location.id,
        lat: location.lat,
        lng: location.lng,
        label: locationLabel(location)
    }))
}

/**
 * @name loadSavedLocations
 * @description Saved pins shared by every geo tool. Written by whichever tool owns the pin.
 * @example loadSavedLocations()
 */
export function loadSavedLocations(): SavedLocation[] {
    if (typeof window === 'undefined') return []
    try {
        const raw = window.localStorage.getItem(SAVED_LOCATIONS_KEY)
        if (!raw) return []
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed
            .map(normalise)
            .filter((location): location is SavedLocation => location !== null)
    } catch {
        return []
    }
}

export function saveLocations(locations: SavedLocation[]) {
    if (typeof window === 'undefined') return
    try {
        window.localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify(locations))
        window.dispatchEvent(new Event(LOCATIONS_CHANGED_EVENT))
    } catch (error) {
        console.warn('Could not persist saved locations', error)
    }
}

/**
 * @name appendSavedLocation
 * @description Adds a pin to the shared store without clobbering pins written by other tools.
 * @example appendSavedLocation(location)
 */
export function appendSavedLocation(
    location: Omit<SavedLocation, 'id' | 'createdAt'> &
        Partial<Pick<SavedLocation, 'id' | 'createdAt'>>
): SavedLocation {
    const saved: SavedLocation = {
        ...location,
        id: location.id ?? newLocationId(),
        createdAt: location.createdAt ?? Date.now()
    }
    saveLocations([saved, ...loadSavedLocations()])
    return saved
}
