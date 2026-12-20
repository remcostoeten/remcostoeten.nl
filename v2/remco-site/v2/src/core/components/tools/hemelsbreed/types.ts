export type RadiusCircle = {
    id: string
    label: string
    lat: number
    lng: number
    radiusKm: number
    color: string
    visible: boolean
}

export type SavedMap = {
    id: string
    name: string
    circles: RadiusCircle[]
    updatedAt: number
}

export type PdokSuggestion = {
    id: string
    label: string
    type: string
}

export type PdokLocation = {
    label: string
    lat: number
    lng: number
}

export type Spot = {
    id: string
    name: string
    lat: number
    lng: number
    kind: string
    address: string | null
}
