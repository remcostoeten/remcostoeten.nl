'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

import type * as L from 'leaflet'
import { MapPin, Trash2, Layers, Loader2, LocateFixed, Search, Check } from 'lucide-react'

import { confirmStep } from '@/core/components/tools/shared/confirm-step'
import { announce, toast } from '@/core/components/tools/ui/toast'

import { PasteButton } from '../components/clipboard-buttons'
import { SendToTool } from '../components/send-to-tool'
import { useClipboard } from '../hooks/use-clipboard'
import { geolocationErrorMessage, locate } from '../utils/geolocation'
import { consumeLocations } from '../utils/location-handoff'
import {
    SAVED_LOCATIONS_KEY,
    loadSavedLocations,
    newLocationId,
    saveLocations,
    toLocationPoints,
    type SavedLocation
} from '../utils/locations'
import { addDarkBaseTiles } from '../utils/map-tiles'
import { reverseGeocode } from '../utils/reverse-geocode'

type SearchResult = {
    place_id: number
    lat: string
    lon: string
    display_name: string
}

type CopyText = (value: string) => Promise<boolean>

const MIN_QUERY_LENGTH = 3

type SavedPoint = SavedLocation & {
    loading?: boolean
}

function savePoints(points: SavedPoint[]) {
    saveLocations(points.map(({ loading: _l, ...rest }) => rest))
}

function escapeHtml(s: string): string {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

function createPinIcon(leaflet: typeof L, selected?: boolean) {
    return leaflet.divIcon({
        className: '',
        iconSize: [30, 42],
        iconAnchor: [15, 40],
        popupAnchor: [0, -36],
        html: `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42" fill="none">
      <path d="M15 41s13-14.5 13-26A13 13 0 1 0 2 15c0 11.5 13 26 13 26z" fill="${selected ? '#f8fafc' : '#e5e5e5'}" stroke="${selected ? '#94a3b8' : '#171717'}" stroke-width="1.5"/>
      <circle cx="15" cy="15" r="5" fill="${selected ? '#818cf8' : '#0a0a0a'}"/>
    </svg>`
    })
}

function popupHtml(p: SavedPoint): string {
    if (p.loading) {
        return `<div style="font-family:inherit;min-width:180px;padding:4px 0">
      <div style="display:flex;align-items:center;gap:8px;color:#94a3b8;font-size:12px">
        <span style="display:inline-block;width:12px;height:12px;border:2px solid #475569;border-top-color:transparent;border-radius:9999px;animation:crds-spin 0.7s linear infinite"></span>
        Looking up address…
      </div>
    </div>`
    }

    const streetLine = [p.street, p.houseNumber].filter(Boolean).join(' ')
    const cityLine = [p.postcode, p.city].filter(Boolean).join(' ')

    const rows: string[] = []

    if (p.city) {
        const headerValue = [p.city, p.country].filter(Boolean).join(', ')
        rows.push(
            `<button type="button" class="crds-copy crds-copy-title" data-copy="${escapeHtml(headerValue)}" title="Click to copy">
        <span>${escapeHtml(p.city)}${p.country ? `<span style="color:#94a3b8;font-weight:400">, ${escapeHtml(p.country)}</span>` : ''}</span>
        <span class="crds-copy-ind" aria-hidden="true"></span>
      </button>`
        )
    }

    const fieldRow = (label: string, value: string) =>
        `<div style="display:flex;gap:8px;align-items:baseline;font-size:11px;line-height:1.5">
      <span style="color:#878787;min-width:44px;font-family:var(--font-jetbrains_mono);font-size:11px">${label}</span>
      <button type="button" class="crds-copy" data-copy="${escapeHtml(value)}" title="Click to copy">
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(value)}</span>
        <span class="crds-copy-ind" aria-hidden="true"></span>
      </button>
    </div>`

    if (streetLine) rows.push(fieldRow('Street', streetLine))
    if (cityLine) rows.push(fieldRow('City', cityLine))
    if (p.region) rows.push(fieldRow('Region', p.region ?? ''))
    rows.push(fieldRow('Lat', p.lat.toFixed(6)))
    rows.push(fieldRow('Lng', p.lng.toFixed(6)))

    const hasHeader = !!p.city

    return `<div style="font-family:inherit;min-width:200px">
    ${rows[0] ?? ''}
    <div style="display:flex;flex-direction:column;gap:3px;margin-top:${hasHeader ? '6px' : '0'};padding-top:${hasHeader ? '6px' : '0'};${hasHeader ? 'border-top:1px solid rgba(148,163,184,0.15)' : ''}">
      ${rows.slice(1).join('')}
    </div>
  </div>`
}

async function handlePopupCopyClick(event: Event, copyText: CopyText) {
    const trigger = (event.target as HTMLElement).closest?.('[data-copy]') as HTMLElement | null
    if (!trigger) return
    const value = trigger.getAttribute('data-copy')
    if (!value) return
    if (!(await copyText(value))) return
    trigger.setAttribute('data-copied', '')
    window.setTimeout(() => trigger.removeAttribute('data-copied'), 1200)
}

function pinName(p: SavedPoint): string {
    return p.city ?? `${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`
}

function searchErrorMessage(status: number): string {
    if (status === 429) return 'Search is busy. Try again in a moment.'
    return 'Search failed. Try again.'
}

export default function CoordinateMarkerTool() {
    const containerRef = useRef<HTMLDivElement>(null)
    const mapRef = useRef<L.Map | null>(null)
    const leafletRef = useRef<typeof L | null>(null)
    const markersRef = useRef<Map<string, L.Marker>>(new Map())
    const [ready, setReady] = useState(false)
    const [points, setPoints] = useState<SavedPoint[]>([])
    const [addMode, setAddMode] = useState(false)
    const addModeRef = useRef(false)
    const [query, setQuery] = useState('')
    const [searchedQuery, setSearchedQuery] = useState<string | null>(null)
    const [suggestions, setSuggestions] = useState<SearchResult[]>([])
    const [searching, setSearching] = useState(false)
    const [searchError, setSearchError] = useState<string | null>(null)
    const [showSuggestions, setShowSuggestions] = useState(false)
    const searchRef = useRef<AbortController | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const listRef = useRef<HTMLUListElement>(null)
    const [locating, setLocating] = useState(false)
    const { copy, copiedKey } = useClipboard(1200)

    addModeRef.current = addMode

    const resolveAddress = useCallback((id: string, lat: number, lng: number) => {
        reverseGeocode(lat, lng).then((info) => {
            setPoints((prev) => {
                const next = prev.map((pt) =>
                    pt.id === id ? { ...pt, ...info, loading: false } : pt
                )
                savePoints(next)
                return next
            })
            announce(info.city ? `Address found: ${info.city}` : 'No address found for the pin')
        })
    }, [])

    const addPoint = useCallback(
        (lat: number, lng: number) => {
            const id = newLocationId()
            const point: SavedPoint = {
                id,
                lat,
                lng,
                createdAt: Date.now(),
                loading: true
            }
            setPoints((prev) => {
                const next = [point, ...prev]
                savePoints(next)
                return next
            })
            resolveAddress(id, lat, lng)
            announce(`Pin added at ${lat.toFixed(5)}, ${lng.toFixed(5)}`)
            return id
        },
        [resolveAddress]
    )

    useEffect(() => {
        const stored = loadSavedLocations()
        const incoming = consumeLocations('coordinate-marker').filter(
            (point) =>
                !stored.some(
                    (saved) =>
                        Math.abs(saved.lat - point.lat) < 1e-4 &&
                        Math.abs(saved.lng - point.lng) < 1e-4
                )
        )
        const added: SavedPoint[] = incoming.map((point) => ({
            id: newLocationId(),
            lat: point.lat,
            lng: point.lng,
            createdAt: Date.now(),
            loading: true
        }))

        const next = [...added, ...stored]
        setPoints(next)
        setReady(true)

        if (added.length > 0) {
            savePoints(next)
            added.forEach((point) => resolveAddress(point.id, point.lat, point.lng))
            toast.success(`Added ${added.length} ${added.length === 1 ? 'pin' : 'pins'}`)
        }
    }, [resolveAddress])

    const addMyLocation = useCallback(async () => {
        setLocating(true)
        try {
            const fix = await locate()
            addPoint(fix.lat, fix.lng)
            mapRef.current?.setView([fix.lat, fix.lng], 15, { animate: true })
            toast.success(`Pinned your location (± ${Math.round(fix.accuracy)} m)`)
        } catch (cause) {
            toast.error(geolocationErrorMessage(cause))
        } finally {
            setLocating(false)
        }
    }, [addPoint])

    useEffect(() => {
        if (!ready || !containerRef.current || mapRef.current) return

        let cancelled = false
        const onPopupClick = (event: Event) => void handlePopupCopyClick(event, copy)

        Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]).then(([mod]) => {
            if (cancelled || !containerRef.current || mapRef.current) return
            const leaflet = mod.default ?? mod
            leafletRef.current = leaflet

            const map = leaflet.map(containerRef.current, {
                center: [52.1326, 5.2913],
                zoom: 7,
                zoomControl: true
            })

            addDarkBaseTiles(leaflet, map)

            map.on('click', (e: L.LeafletMouseEvent) => {
                if (!addModeRef.current) return
                addPoint(e.latlng.lat, e.latlng.lng)
            })

            map.on('popupopen', (e: L.PopupEvent) => {
                e.popup.getElement()?.addEventListener('click', onPopupClick)
            })

            mapRef.current = map
            syncMarkers(leaflet, map)
        })

        return () => {
            cancelled = true
            mapRef.current?.remove()
            mapRef.current = null
            leafletRef.current = null
            markersRef.current.clear()
        }
    }, [ready])

    useEffect(() => {
        const leaflet = leafletRef.current
        const map = mapRef.current
        if (!leaflet || !map) return
        syncMarkers(leaflet, map)
    }, [points])

    function syncMarkers(leaflet: typeof L, map: L.Map) {
        const store = markersRef.current
        const activeIds = new Set(points.map((p) => p.id))

        for (const [id, marker] of Array.from(store.entries())) {
            if (!activeIds.has(id)) {
                map.removeLayer(marker)
                store.delete(id)
            }
        }

        for (const p of points) {
            const existing = store.get(p.id)
            if (existing) {
                existing.setLatLng([p.lat, p.lng])
                existing.setPopupContent(popupHtml(p))
                existing.getElement()?.setAttribute('title', pinName(p))
            } else {
                const marker = leaflet
                    .marker([p.lat, p.lng], { icon: createPinIcon(leaflet), title: pinName(p) })
                    .addTo(map)
                    .bindPopup(popupHtml(p), {
                        className: 'crds-popup',
                        closeButton: true,
                        offset: leaflet.point(0, -36)
                    })
                store.set(p.id, marker)
            }
        }
    }

    const removePoint = useCallback((id: string, index: number) => {
        setPoints((prev) => {
            const next = prev.filter((p) => p.id !== id)
            savePoints(next)
            return next
        })
        announce('Pin removed')
        requestAnimationFrame(() => {
            const rows = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-pin]')
            if (rows?.length) rows[Math.min(index, rows.length - 1)].focus()
            else inputRef.current?.focus({ preventScroll: true })
        })
    }, [])

    const clearAll = useCallback(() => {
        if (points.length === 0) return
        if (
            !confirmStep(
                'clear-pins',
                'Clear all pins? They are also removed from My location and Hemelsbreed.'
            )
        )
            return
        setPoints([])
        savePoints([])
    }, [points.length])

    const flyTo = useCallback((p: SavedPoint) => {
        const map = mapRef.current
        const store = markersRef.current
        if (!map) return
        map.setView([p.lat, p.lng], 14, { animate: true })
        const marker = store.get(p.id)
        marker?.openPopup()
    }, [])

    useEffect(() => () => searchRef.current?.abort(), [])

    async function runSearch(value: string) {
        const q = value.trim()
        setShowSuggestions(true)
        if (q.length < MIN_QUERY_LENGTH) {
            setSearchedQuery(q)
            setSuggestions([])
            setSearchError(`Type at least ${MIN_QUERY_LENGTH} characters to search.`)
            return
        }
        searchRef.current?.abort()
        const ctrl = new AbortController()
        searchRef.current = ctrl
        setSearchedQuery(q)
        setSuggestions([])
        setSearchError(null)
        setSearching(true)
        try {
            const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=10&q=${encodeURIComponent(q)}`
            const res = await fetch(url, {
                headers: { Accept: 'application/json' },
                signal: ctrl.signal
            })
            if (!res.ok) {
                setSearchError(searchErrorMessage(res.status))
                return
            }
            const data: SearchResult[] = await res.json()
            setSuggestions(data)
        } catch (error) {
            if (ctrl.signal.aborted) return
            console.warn('Place search failed', error)
            setSearchError('Search failed. Check your connection and try again.')
        } finally {
            if (searchRef.current === ctrl) setSearching(false)
        }
    }

    const pickSuggestion = useCallback(
        (s: SearchResult) => {
            const lat = parseFloat(s.lat)
            const lng = parseFloat(s.lon)
            addPoint(lat, lng)
            mapRef.current?.setView([lat, lng], 14, { animate: true })
            setQuery('')
            setSearchedQuery(null)
            setSuggestions([])
            setShowSuggestions(false)
            inputRef.current?.focus()
        },
        [addPoint]
    )

    return (
        <>
            <style>{`
				@keyframes crds-spin {
					to { transform: rotate(360deg); }
				}
				.crds-popup .leaflet-popup-content-wrapper {
					background: #111113;
					color: #e5e5e5;
					border: 1px solid rgba(148, 163, 184, 0.18);
					border-radius: 10px;
					box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
				}
				.crds-popup .leaflet-popup-content {
					margin: 12px 14px;
					line-height: 1.5;
				}
				.crds-popup .leaflet-popup-tip {
					background: #111113;
					border: 1px solid rgba(148, 163, 184, 0.18);
					box-shadow: none;
				}
				.crds-popup .leaflet-popup-close-button {
					color: #a3a3a3;
				}
				.crds-popup .leaflet-popup-close-button:hover {
					color: #fff;
				}
				.crds-popup .crds-copy {
					cursor: pointer;
					background: transparent;
					border: 0;
					padding: 1px 4px;
					margin: -1px -4px;
					border-radius: 4px;
					font-family: ui-monospace, monospace;
					font-size: 11px;
					color: #e2e8f0;
					display: inline-flex;
					align-items: center;
					gap: 6px;
					max-width: 100%;
					min-width: 0;
				}
				.crds-popup .crds-copy:hover {
					background: rgba(148, 163, 184, 0.14);
				}
				.crds-popup .crds-copy-title {
					font-family: inherit;
					font-size: 13px;
					font-weight: 600;
					color: #f8fafc;
				}
				.crds-popup .crds-copy .crds-copy-ind::after {
					content: '⧉';
					opacity: 0;
					transition: opacity 0.15s;
				}
				.crds-popup .crds-copy:hover .crds-copy-ind::after {
					opacity: 0.55;
				}
				.crds-popup .crds-copy[data-copied] {
					color: #86efac;
				}
				.crds-popup .crds-copy[data-copied] .crds-copy-ind::after {
					content: '✓';
					opacity: 1;
				}
			`}</style>
            <div className='grid gap-4 @5xl:grid-cols-[1fr_360px]'>
                <div className='flex flex-col gap-3'>
                    <form
                        role='search'
                        className='relative'
                        onSubmit={(e) => {
                            e.preventDefault()
                            void runSearch(query)
                        }}
                        onBlur={(e) => {
                            if (e.currentTarget.contains(e.relatedTarget)) return
                            window.setTimeout(() => setShowSuggestions(false), 150)
                        }}
                        onKeyDown={(e) => {
                            if (e.key !== 'Escape') return
                            e.preventDefault()
                            inputRef.current?.focus()
                            setShowSuggestions(false)
                        }}
                    >
                        <button
                            type='submit'
                            aria-label='Search'
                            disabled={searching}
                            className='absolute top-1/2 left-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none'
                        >
                            <Search aria-hidden className='size-4' />
                        </button>
                        <input
                            ref={inputRef}
                            type='search'
                            name='place'
                            aria-label='Search for an address, city or place'
                            autoComplete='off'
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onFocus={() => setShowSuggestions(searchedQuery !== null)}
                            placeholder='Search for an address, city or place, then press Enter'
                            className='h-10 w-full rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) pr-9 pl-9 text-sm placeholder:text-muted-foreground focus:border-(--color-border-subtle) focus:border-foreground/45 focus:outline-none focus-visible:outline-none'
                        />
                        {searching ? (
                            <Loader2 className='absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground' />
                        ) : (
                            <PasteButton
                                label='Paste an address or coordinates'
                                tipAlign='end'
                                className='absolute top-1/2 right-1.5 -translate-y-1/2'
                                onPaste={(text) => {
                                    setQuery(text.trim())
                                    void runSearch(text)
                                }}
                            />
                        )}
                        {showSuggestions && searchedQuery !== null ? (
                            <div className='absolute right-0 left-0 z-[2000] mt-1.5 overflow-hidden rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) shadow-2xl shadow-black/60'>
                                <div className='flex items-center justify-between border-b border-(--color-border-subtle) bg-(--color-button-bg) px-3 py-1.5 font-mono text-[11px] text-muted-foreground'>
                                    <span>
                                        {searching
                                            ? 'Searching…'
                                            : searchError
                                              ? 'No results'
                                              : `${suggestions.length} result${suggestions.length === 1 ? '' : 's'}`}
                                    </span>
                                </div>
                                {searchError ? (
                                    <div role='alert' className='px-3 py-4 text-xs text-red-400'>
                                        {searchError}
                                    </div>
                                ) : suggestions.length === 0 && !searching ? (
                                    <div className='px-3 py-4 text-xs text-muted-foreground italic'>
                                        No matches for “{searchedQuery}”.
                                    </div>
                                ) : (
                                    <ul className='max-h-[360px] divide-y divide-(--color-border-subtle) overflow-y-auto'>
                                        {suggestions.map((s) => {
                                            const parts = s.display_name
                                                .split(',')
                                                .map((p) => p.trim())
                                            const primary = parts[0] ?? s.display_name
                                            const secondary = parts.slice(1).join(', ')
                                            return (
                                                <li key={s.place_id}>
                                                    <button
                                                        type='button'
                                                        onMouseDown={(e) => e.preventDefault()}
                                                        onClick={() => pickSuggestion(s)}
                                                        className='flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-(--color-button-bg)'
                                                    >
                                                        <MapPin
                                                            aria-hidden
                                                            className='mt-0.5 size-3.5 shrink-0 text-foreground/70'
                                                        />
                                                        <div className='min-w-0 flex-1'>
                                                            <div className='truncate text-xs font-medium text-foreground'>
                                                                {primary}
                                                            </div>
                                                            {secondary ? (
                                                                <div className='mt-0.5 truncate text-[11px] text-muted-foreground'>
                                                                    {secondary}
                                                                </div>
                                                            ) : null}
                                                        </div>
                                                        <span className='shrink-0 pt-0.5 font-mono text-[10px] text-muted-foreground'>
                                                            {parseFloat(s.lat).toFixed(3)},{' '}
                                                            {parseFloat(s.lon).toFixed(3)}
                                                        </span>
                                                    </button>
                                                </li>
                                            )
                                        })}
                                    </ul>
                                )}
                            </div>
                        ) : null}
                        <p role='status' className='sr-only'>
                            {searching
                                ? 'Searching…'
                                : showSuggestions && searchedQuery !== null && !searchError
                                  ? `${suggestions.length} result${suggestions.length === 1 ? '' : 's'}`
                                  : ''}
                        </p>
                    </form>

                    <div className='ps-card'>
                        <div
                            ref={containerRef}
                            className={`group/map h-[420px] w-full overflow-hidden rounded-[3px] border transition-colors @3xl:h-[560px] ${
                                addMode ? 'border-foreground/40' : 'border-(--color-border-subtle)'
                            }`}
                            style={{ cursor: addMode ? 'crosshair' : '' }}
                            role='application'
                            aria-label='Interactive map. Arrow keys pan, plus and minus zoom. In add mode, click or press Enter to drop a pin at the centre.'
                            onKeyDown={(event) => {
                                const map = mapRef.current
                                if (event.key !== 'Enter' || !addMode || !map) return
                                if (event.target !== event.currentTarget) return
                                event.preventDefault()
                                const center = map.getCenter()
                                addPoint(center.lat, center.lng)
                            }}
                        >
                            <span
                                aria-hidden
                                className={`pointer-events-none absolute top-1/2 left-1/2 z-[450] hidden size-3 -translate-1/2 rounded-full border-2 border-white ${addMode ? 'group-focus-visible/map:block' : ''}`}
                            />
                        </div>
                        <div className='absolute top-2 right-2 z-[900] flex items-center gap-2 rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) px-2 py-1.5 shadow-lg shadow-black/40 backdrop-blur'>
                            <button
                                type='button'
                                onClick={addMyLocation}
                                disabled={locating}
                                className='inline-flex items-center gap-1.5 rounded bg-(--color-button-bg) px-2 py-1 text-xs text-foreground/80 transition-colors hover:bg-(--color-button-bg-hover) disabled:opacity-50'
                                title='Pin your current position'
                            >
                                {locating ? (
                                    <Loader2 className='size-3.5 animate-spin' />
                                ) : (
                                    <LocateFixed className='size-3.5' />
                                )}
                                {locating ? 'Locating…' : 'My location'}
                            </button>
                            <button
                                type='button'
                                onClick={() => setAddMode((v) => !v)}
                                aria-pressed={addMode}
                                className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs transition-colors ${
                                    addMode
                                        ? 'bg-foreground text-background'
                                        : 'bg-(--color-button-bg) text-foreground/80 hover:bg-(--color-button-bg-hover)'
                                }`}
                            >
                                <MapPin className='size-3.5' />
                                {addMode ? 'Add mode on' : 'Add mode'}
                            </button>
                        </div>
                    </div>

                    <p className='text-xs text-muted-foreground'>
                        Toggle <span className='text-foreground'>Add mode</span>, then click the
                        map, or focus it and press Enter, to drop a pin. Search for an address, or
                        click any coordinate or city to copy. Works worldwide.
                    </p>
                </div>

                <aside className='flex flex-col gap-3'>
                    <div className='flex items-center justify-between'>
                        <div className='flex items-center gap-2 text-sm'>
                            <Layers className='size-4 text-muted-foreground' />
                            <span>
                                {points.length} pin
                                {points.length === 1 ? '' : 's'}
                            </span>
                        </div>
                        <button
                            onClick={clearAll}
                            disabled={points.length === 0}
                            className='inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40'
                        >
                            <Trash2 className='size-3.5' /> Clear
                        </button>
                    </div>

                    {points.length > 0 && (
                        <SendToTool
                            from='coordinate-marker'
                            points={() => toLocationPoints(points)}
                            label='Send all pins to'
                            className='w-full justify-center'
                        />
                    )}

                    {points.length === 0 ? (
                        <div className='rounded-md border border-(--color-border-subtle) p-4 text-sm text-muted-foreground'>
                            No pins yet. Toggle <strong>Add mode</strong> and click anywhere on the
                            map to save a coordinate.
                        </div>
                    ) : (
                        <ul
                            ref={listRef}
                            className='flex max-h-[560px] flex-col gap-2 overflow-y-auto pr-1'
                        >
                            {points.map((p, index) => {
                                const street = [p.street, p.houseNumber].filter(Boolean).join(' ')
                                const cityLine = [p.postcode, p.city].filter(Boolean).join(' ')
                                return (
                                    <li
                                        key={p.id}
                                        className='group overflow-hidden rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) transition-colors hover:border-foreground/25'
                                    >
                                        <div className='flex items-start gap-2 border-b border-(--color-border-subtle) bg-(--color-button-bg) px-3 py-2'>
                                            <MapPin className='mt-0.5 size-3.5 shrink-0 text-foreground/70' />
                                            <button
                                                data-pin=''
                                                onClick={() => flyTo(p)}
                                                className='min-w-0 flex-1 text-left'
                                            >
                                                {p.loading ? (
                                                    <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                                                        <Loader2 className='size-3 animate-spin' />{' '}
                                                        Resolving…
                                                    </div>
                                                ) : p.city ? (
                                                    <div className='truncate text-sm leading-tight font-medium'>
                                                        {p.city}
                                                        {p.country ? (
                                                            <span className='font-normal text-muted-foreground'>
                                                                , {p.country}
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                ) : (
                                                    <div className='text-xs text-muted-foreground italic'>
                                                        Unknown location
                                                    </div>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => removePoint(p.id, index)}
                                                className='shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-400'
                                                aria-label={`Remove pin ${pinName(p)}`}
                                            >
                                                <Trash2 className='size-3.5' />
                                            </button>
                                        </div>

                                        <dl className='grid grid-cols-[52px_1fr] gap-x-3 gap-y-1 px-3 py-2 text-[11px]'>
                                            {street ? (
                                                <>
                                                    <dt className='pt-0.5 font-mono text-[11px] text-muted-foreground'>
                                                        Street
                                                    </dt>
                                                    <dd className='truncate text-foreground/90'>
                                                        {street}
                                                    </dd>
                                                </>
                                            ) : null}
                                            {cityLine ? (
                                                <>
                                                    <dt className='pt-0.5 font-mono text-[11px] text-muted-foreground'>
                                                        City
                                                    </dt>
                                                    <dd>
                                                        <CopyValue
                                                            label='city'
                                                            value={cityLine}
                                                            copied={copiedKey === `${p.id}:city`}
                                                            onCopy={() =>
                                                                copy(cityLine, `${p.id}:city`)
                                                            }
                                                        />
                                                    </dd>
                                                </>
                                            ) : null}
                                            {p.region ? (
                                                <>
                                                    <dt className='pt-0.5 font-mono text-[11px] text-muted-foreground'>
                                                        Region
                                                    </dt>
                                                    <dd className='truncate text-foreground/90'>
                                                        {p.region}
                                                    </dd>
                                                </>
                                            ) : null}
                                            <dt className='pt-0.5 font-mono text-[11px] text-muted-foreground'>
                                                Lat
                                            </dt>
                                            <dd>
                                                <CopyValue
                                                    label='latitude'
                                                    value={p.lat.toFixed(6)}
                                                    mono
                                                    copied={copiedKey === `${p.id}:lat`}
                                                    onCopy={() =>
                                                        copy(p.lat.toFixed(6), `${p.id}:lat`)
                                                    }
                                                />
                                            </dd>
                                            <dt className='pt-0.5 font-mono text-[11px] text-muted-foreground'>
                                                Lng
                                            </dt>
                                            <dd>
                                                <CopyValue
                                                    label='longitude'
                                                    value={p.lng.toFixed(6)}
                                                    mono
                                                    copied={copiedKey === `${p.id}:lng`}
                                                    onCopy={() =>
                                                        copy(p.lng.toFixed(6), `${p.id}:lng`)
                                                    }
                                                />
                                            </dd>
                                        </dl>
                                    </li>
                                )
                            })}
                        </ul>
                    )}

                    <p className='border-t border-(--color-border-subtle) pt-2 text-xs leading-relaxed text-muted-foreground'>
                        Reverse geocoding by OpenStreetMap Nominatim. Pins are shared with the other
                        map tools, stored under{' '}
                        <code className='text-foreground'>{SAVED_LOCATIONS_KEY}</code>.
                    </p>
                </aside>
            </div>
        </>
    )
}

function CopyValue({
    label,
    value,
    onCopy,
    copied,
    mono
}: {
    label: string
    value: string
    onCopy: () => void
    copied: boolean
    mono?: boolean
}) {
    return (
        <button
            type='button'
            onClick={onCopy}
            aria-label={`Copy ${label} ${value}`}
            title={copied ? 'Copied!' : 'Click to copy'}
            className={`group/copy -mx-1 inline-flex max-w-full items-center gap-1.5 truncate rounded px-1 py-0.5 text-left transition-colors hover:bg-(--color-button-bg) ${
                mono ? 'font-mono' : ''
            } ${copied ? 'text-foreground/70' : 'text-foreground/90'}`}
        >
            <span className='truncate'>{value}</span>
            {copied ? (
                <Check className='size-3 shrink-0' />
            ) : (
                <svg
                    xmlns='http://www.w3.org/2000/svg'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='currentColor'
                    strokeWidth='2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    className='size-3 shrink-0 opacity-0 transition-opacity group-hover/copy:opacity-60'
                >
                    <rect width='14' height='14' x='8' y='8' rx='2' />
                    <path d='M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2' />
                </svg>
            )}
        </button>
    )
}
