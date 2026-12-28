'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { Crosshair, Loader2, MapPin, Search } from 'lucide-react'

import { Input } from '@/core/components/tools/ui/input'
import { cn } from '@/core/utils/cn'

import { PasteButton } from '../../components/clipboard-buttons'
import type { PdokLocation, PdokSuggestion } from '../types'
import { parseLatLng } from '../utils/geo'
import { isGoogleMapsShortLink, parseGoogleMapsUrl } from '../utils/google-maps'
import { lookupLocation, suggestLocations } from '../utils/pdok'

type Props = {
    onPick: (location: PdokLocation) => void
}

export function LocationSearch({ onPick }: Props) {
    const [query, setQuery] = useState('')
    const [suggestions, setSuggestions] = useState<PdokSuggestion[]>([])
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [active, setActive] = useState(0)
    const wrapRef = useRef<HTMLDivElement>(null)

    const gmaps = useMemo(() => parseGoogleMapsUrl(query), [query])
    const shortLink = useMemo(() => isGoogleMapsShortLink(query), [query])
    const coords = useMemo(() => (gmaps ? null : parseLatLng(query)), [query, gmaps])
    const listed = open && !coords && !gmaps && !shortLink && suggestions.length > 0
    const expanded = listed || (open && (coords !== null || gmaps !== null))

    useEffect(() => {
        const trimmed = query.trim()
        if (coords || gmaps || shortLink || trimmed.length < 2) {
            setSuggestions([])
            return
        }

        const controller = new AbortController()
        const timer = setTimeout(async () => {
            setLoading(true)
            try {
                const results = await suggestLocations(trimmed, controller.signal)
                setSuggestions(results)
                setActive(0)
                setOpen(true)
            } catch (error) {
                if (!controller.signal.aborted) console.warn(error)
            } finally {
                setLoading(false)
            }
        }, 250)

        return () => {
            controller.abort()
            clearTimeout(timer)
        }
    }, [query, coords, gmaps, shortLink])

    useEffect(() => {
        function onDocClick(event: MouseEvent) {
            if (!wrapRef.current?.contains(event.target as Node)) setOpen(false)
        }
        document.addEventListener('mousedown', onDocClick)
        return () => document.removeEventListener('mousedown', onDocClick)
    }, [])

    function pickCoords() {
        if (!coords) return
        setOpen(false)
        onPick({
            label: `${coords.lat}, ${coords.lng}`,
            lat: coords.lat,
            lng: coords.lng
        })
        setQuery('')
    }

    function pickGmaps() {
        if (!gmaps) return
        setOpen(false)
        onPick({
            label: gmaps.label ?? `${gmaps.lat}, ${gmaps.lng}`,
            lat: gmaps.lat,
            lng: gmaps.lng
        })
        setQuery('')
    }

    async function pick(suggestion: PdokSuggestion) {
        setOpen(false)
        setQuery(suggestion.label)
        try {
            const location = await lookupLocation(suggestion.id)
            if (location) {
                onPick(location)
                setQuery('')
            }
        } catch (error) {
            console.warn(error)
        }
    }

    function onKeyDown(event: React.KeyboardEvent) {
        if (coords || gmaps || shortLink) {
            if (event.key === 'Enter') {
                event.preventDefault()
                if (coords) pickCoords()
                else if (gmaps) pickGmaps()
            } else if (event.key === 'Escape') {
                setOpen(false)
            }
            return
        }
        if (!open && suggestions.length > 0 && event.key === 'ArrowDown') {
            event.preventDefault()
            setOpen(true)
            return
        }
        if (!open || suggestions.length === 0) return
        if (event.key === 'ArrowDown') {
            event.preventDefault()
            setActive((i) => Math.min(i + 1, suggestions.length - 1))
        } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setActive((i) => Math.max(i - 1, 0))
        } else if (event.key === 'Enter') {
            event.preventDefault()
            const chosen = suggestions[active]
            if (chosen) pick(chosen)
        } else if (event.key === 'Escape') {
            setOpen(false)
        }
    }

    return (
        <div ref={wrapRef} className='relative'>
            <div className='relative'>
                <Search
                    aria-hidden
                    className='pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground'
                />
                <Input
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value)
                        setOpen(true)
                    }}
                    onBlur={() => setOpen(false)}
                    onFocus={() =>
                        (coords || gmaps || shortLink || suggestions.length > 0) && setOpen(true)
                    }
                    onKeyDown={onKeyDown}
                    placeholder='Address, postcode, place or Google Maps link'
                    className='pr-8 pl-8 transition-colors focus-visible:bg-muted/50'
                    aria-label='Search a location in the Netherlands'
                    role='combobox'
                    aria-autocomplete='list'
                    aria-expanded={expanded}
                    aria-controls={expanded ? 'location-options' : undefined}
                    aria-activedescendant={
                        expanded ? `location-option-${listed ? active : 0}` : undefined
                    }
                    autoComplete='off'
                />
                {loading ? (
                    <Loader2
                        aria-hidden
                        className='absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-muted-foreground'
                    />
                ) : (
                    <PasteButton
                        label='Paste an address, postcode or Maps link'
                        tipAlign='end'
                        className='absolute top-1/2 right-1 -translate-y-1/2'
                        onPaste={(text) => {
                            setQuery(text.trim())
                            setOpen(true)
                        }}
                    />
                )}
            </div>

            {open && coords && (
                <ul
                    id='location-options'
                    role='listbox'
                    className='absolute z-[500] mt-1 w-full overflow-auto border border-(--color-border-subtle) bg-(--color-card-bg) shadow-lg'
                >
                    <li
                        id='location-option-0'
                        role='option'
                        aria-selected
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={pickCoords}
                        className='flex w-full cursor-pointer items-center gap-2 bg-(--color-button-bg-hover) px-3 py-2 text-left text-sm text-foreground'
                    >
                        <Crosshair
                            aria-hidden
                            className='size-3.5 shrink-0 text-muted-foreground'
                        />
                        <span className='truncate'>
                            Drop pin at {coords.lat}, {coords.lng}
                        </span>
                        <span className='ml-auto shrink-0 text-xs text-muted-foreground'>
                            lat lng
                        </span>
                    </li>
                </ul>
            )}

            {open && gmaps && (
                <ul
                    id='location-options'
                    role='listbox'
                    className='absolute z-[500] mt-1 w-full overflow-auto border border-(--color-border-subtle) bg-(--color-card-bg) shadow-lg'
                >
                    <li
                        id='location-option-0'
                        role='option'
                        aria-selected
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={pickGmaps}
                        className='flex w-full cursor-pointer items-center gap-2 bg-(--color-button-bg-hover) px-3 py-2 text-left text-sm text-foreground'
                    >
                        <MapPin aria-hidden className='size-3.5 shrink-0 text-muted-foreground' />
                        <span className='truncate'>
                            Drop pin at{' '}
                            {gmaps.label ?? `${gmaps.lat.toFixed(5)}, ${gmaps.lng.toFixed(5)}`}
                        </span>
                        <span className='ml-auto shrink-0 text-xs text-muted-foreground'>
                            Google Maps
                        </span>
                    </li>
                </ul>
            )}

            {shortLink && !gmaps && (
                <p className='absolute z-[500] mt-1 w-full border border-(--color-border-subtle) bg-(--color-card-bg) px-3 py-2 text-sm text-muted-foreground shadow-lg'>
                    Shortened Google Maps links can only be expanded by a server. Open the link in
                    your browser and paste the full address bar URL here instead.
                </p>
            )}

            {listed && (
                <ul
                    id='location-options'
                    role='listbox'
                    className='absolute z-[500] mt-1 max-h-72 w-full overflow-auto border border-(--color-border-subtle) bg-(--color-card-bg) shadow-lg'
                >
                    {suggestions.map((suggestion, index) => (
                        <li
                            key={suggestion.id}
                            id={`location-option-${index}`}
                            role='option'
                            aria-selected={index === active}
                            onMouseDown={(event) => event.preventDefault()}
                            onMouseEnter={() => setActive(index)}
                            onClick={() => pick(suggestion)}
                            className={cn(
                                'flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-sm text-foreground',
                                index === active && 'bg-(--color-button-bg-hover)'
                            )}
                        >
                            <MapPin
                                aria-hidden
                                className='size-3.5 shrink-0 text-muted-foreground'
                            />
                            <span className='truncate'>{suggestion.label}</span>
                        </li>
                    ))}
                </ul>
            )}

            <p role='status' className='sr-only'>
                {shortLink && !gmaps
                    ? 'Shortened Google Maps links can only be expanded by a server. Paste the full address bar URL instead.'
                    : listed
                      ? `${suggestions.length} ${suggestions.length === 1 ? 'suggestion' : 'suggestions'}`
                      : ''}
            </p>
        </div>
    )
}
