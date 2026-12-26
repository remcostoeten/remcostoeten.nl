'use client'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

import { cn } from '@/core/utils/cn'

import desktop from '../assets/desktop.webp'
import { EDITOR_ICONS, type EditorIcon } from '../data/editor-icons'
import { readText, saveImage } from '../utils/capture'
import { bounds, paint, type Box, type Mark, type Point } from '../utils/drawing'

const colors = ['#fe5101', '#e52b2b', '#ffd60a', '#2fbf71', '#2f80ed', '#ffffff', '#000000']
const panel =
    'fixed flex max-w-[98vw] -translate-x-1/2 items-center gap-0.5 overflow-x-auto rounded-lg border border-[#0d0d0d] bg-[#040404] p-1.5 whitespace-nowrap text-[#a0a0a0] [&_button]:cursor-pointer [&_button]:rounded-md [&_button]:hover:bg-white/10 [&_button]:focus-visible:bg-white/20 [&_button]:focus-visible:outline-none'
const empty: Mark[] = []
const still = [
    '**:[animation-play-state:paused]!',
    '[&_*::before]:[animation-play-state:paused]!',
    '[&_*::after]:[animation-play-state:paused]!'
]
function clamp(n: number, max: number) {
    return Math.max(0, Math.min(n, max))
}
function center(n: number, width: number, screen: number) {
    return Math.max(Math.min(width / 2, screen / 2), Math.min(n, screen - width / 2))
}
function contains(box: Box, p: Point, pad = 0) {
    return (
        p.x >= box.x - pad &&
        p.y >= box.y - pad &&
        p.x <= box.x + box.w + pad &&
        p.y <= box.y + box.h + pad
    )
}

type Props = {
    session?: {
        frame: Promise<HTMLCanvasElement>
        mode: string
        close: (msg: string) => void
        remember: (blob: Blob, pin: boolean) => void
        read: (text: string) => void
        record: (box: Box) => void
    }
}
export default function Kiekje({ session }: Props) {
    const [pointer, setPointer] = useState<Point>()
    const [loupe, setLoupe] = useState(true)
    const [snap, setSnap] = useState<Box>()
    const [working, setWorking] = useState(false)
    const flash = useRef<HTMLDivElement>(null)
    const shutter = useRef<HTMLAudioElement>(null)
    const magnifier = useRef<HTMLCanvasElement>(null)
    const [hex, setHex] = useState('')
    const source = session?.frame
    const generation = useRef(0)
    useEffect(
        () => () => {
            generation.current++
        },
        []
    )
    useEffect(() => {
        shutter.current = new Audio('/kiekje/capture.oga')
    }, [])
    const canvas = useRef<HTMLCanvasElement>(null)
    const frame = useRef<HTMLCanvasElement | null>(null)
    const [screen, setScreen] = useState(() =>
        session ? { w: innerWidth, h: innerHeight } : { w: 0, h: 0 }
    )
    const [ready, setReady] = useState(false)
    const [active, setActive] = useState(!!session)
    const [crop, setCrop] = useState<Box>()
    const [tool, setTool] = useState<EditorIcon>('region')
    const [history, setHistory] = useState<Mark[][]>([empty])
    const [index, setIndex] = useState(0)
    const [selected, select] = useState(-1)
    const [color, setColor] = useState(colors[0])
    const [size, setSize] = useState(4)
    const [opacity, setOpacity] = useState(100)
    const [message, setMessage] = useState('')
    const [drag, setDrag] = useState<{
        start: Point
        box?: Box
        handle: string
        mark?: Mark
        id: number
    }>()
    const marks = history[index]
    const visible = drag?.mark
        ? drag.id < 0
            ? [...marks, drag.mark]
            : marks.map((m, i) => (i === drag.id ? drag.mark! : m))
        : marks
    useEffect(() => {
        if (!pointer || !frame.current || !loupe || crop) return
        const { x, y } = pointer
        const g = magnifier.current?.getContext('2d')
        if (!g) return
        g.imageSmoothingEnabled = false
        g.drawImage(frame.current, x - 7, y - 7, 15, 15, 0, 0, 120, 120)
        g.strokeStyle = '#fe5101'
        g.strokeRect(56, 56, 8, 8)
        const rgb = frame.current.getContext('2d')?.getImageData(x, y, 1, 1).data
        if (rgb)
            setHex(
                '#' +
                    Array.from(rgb.slice(0, 3))
                        .map((v) => v.toString(16).padStart(2, '0'))
                        .join('')
            )
    }, [pointer, crop, loupe, ready])
    async function copyColour(p: Point) {
        const image = frame.current ?? (await source?.catch(() => undefined))
        const rgb = image?.getContext('2d')?.getImageData(p.x, p.y, 1, 1).data
        if (!rgb) return
        const value =
            '#' +
            Array.from(rgb.slice(0, 3))
                .map((v) => v.toString(16).padStart(2, '0'))
                .join('')
        navigator.clipboard.writeText(value).then(
            () => reset(false, value + ' copied'),
            () => setMessage(value)
        )
    }

    useEffect(() => {
        if (source) {
            let closed = false
            source.then(
                (image) => {
                    if (closed) return
                    frame.current = image
                    setReady(true)
                },
                () => {
                    if (!closed) session?.close('Could not render this page.')
                }
            )
            const root = document.documentElement
            const { overflow, scrollbarGutter } = root.style
            if (root.clientWidth < innerWidth) root.style.scrollbarGutter = 'stable'
            root.style.overflow = 'hidden'
            root.classList.add(...still)
            function cancel() {
                session?.close('Viewport changed. Capture again.')
            }
            window.addEventListener('resize', cancel)
            return () => {
                closed = true
                root.style.overflow = overflow
                root.style.scrollbarGutter = scrollbarGutter
                root.classList.remove(...still)
                window.removeEventListener('resize', cancel)
            }
        }
        const image = new Image()
        function resize() {
            const c = document.createElement('canvas')
            c.width = innerWidth
            c.height = innerHeight
            const scale = Math.max(c.width / image.width, c.height / image.height)
            c.getContext('2d')?.drawImage(
                image,
                (c.width - image.width * scale) / 2,
                0,
                image.width * scale,
                image.height * scale
            )
            frame.current = c
            setScreen({ w: c.width, h: c.height })
            setActive(false)
            setCrop(undefined)
            setDrag(undefined)
        }
        image.onload = () => {
            resize()
            window.addEventListener('resize', resize)
        }
        image.src = desktop.src
        return () => {
            image.onload = null
            window.removeEventListener('resize', resize)
        }
    }, [source])
    useEffect(() => {
        draw()
    }, [visible, screen, ready])
    function draw() {
        const g = canvas.current?.getContext('2d')
        if (!g) return
        g.clearRect(0, 0, screen.w, screen.h)
        if (!source && frame.current) g.drawImage(frame.current, 0, 0)
        for (const m of visible) paint(g, m, frame.current)
    }
    function reset(start = false, msg = '') {
        generation.current++
        if (!start && session) {
            session.close(msg)
            return
        }
        setPointer(undefined)
        setSnap(undefined)
        setActive(start)
        setMessage(msg)
        setCrop(undefined)
        setTool('region')
        setHistory([empty])
        setIndex(0)
        select(-1)
        setDrag(undefined)
    }
    function commit(next: Mark[]) {
        setHistory([...history.slice(0, index + 1), next])
        setIndex(index + 1)
        select(-1)
    }
    function choose(icon: EditorIcon) {
        select(-1)
        if (icon === 'undo') setIndex(Math.max(0, index - 1))
        else if (icon === 'redo') setIndex(Math.min(history.length - 1, index + 1))
        else if (icon === 'clear') commit([])
        else setTool(icon)
    }
    function point(e: PointerEvent) {
        return {
            x: clamp(Math.round(e.clientX), screen.w),
            y: clamp(Math.round(e.clientY), screen.h)
        }
    }
    function down(e: PointerEvent<HTMLCanvasElement>) {
        if (!active || e.button !== 0 || drag) return
        if (working) return
        const start = point(e)
        if (session?.mode === 'color') {
            void copyColour(start)
            return
        }
        e.currentTarget.setPointerCapture(e.pointerId)
        setMessage('')
        select(-1)
        const base = { start, handle: '', id: -1 }
        if (crop) {
            const handle =
                (Math.abs(start.y - crop.y) < 7
                    ? 'n'
                    : Math.abs(start.y - crop.y - crop.h) < 7
                      ? 's'
                      : '') +
                (Math.abs(start.x - crop.x) < 7
                    ? 'w'
                    : Math.abs(start.x - crop.x - crop.w) < 7
                      ? 'e'
                      : '')
            if (handle && contains(crop, start, 7)) {
                setDrag({ ...base, box: crop, handle })
                return
            }
            if (tool === 'select') {
                for (let i = marks.length - 1; i >= 0; i--) {
                    const mark = marks[i]
                    const box = bounds(mark.points)
                    if (mark.tool === 'text' || mark.tool === 'emoji') {
                        box.w = mark.size * 5 * mark.text.length
                        box.h = mark.size * 6
                    }
                    if (contains(box, start, Math.max(7, mark.size * 4))) {
                        select(i)
                        setDrag({
                            ...base,
                            id: i,
                            mark,
                            box,
                            handle:
                                box.w &&
                                box.h &&
                                Math.hypot(start.x - box.x - box.w, start.y - box.y - box.h) < 10
                                    ? 'resize'
                                    : ''
                        })
                        return
                    }
                }
                return
            }
            if (tool !== 'region') {
                const text =
                    tool === 'text'
                        ? prompt('Text')
                        : tool === 'emoji'
                          ? prompt('Emoji', '👍')
                          : String(marks.filter((m) => m.tool === 'step').length + 1)
                if (!text) return
                const mark = { tool, points: [start], color, size, opacity, text }
                if (['step', 'emoji', 'check', 'cross', 'text'].includes(tool))
                    commit([...marks, mark])
                else setDrag({ ...base, mark })
                return
            }
            if (contains(crop, start)) {
                setDrag({ ...base, box: crop, handle: 'move' })
                return
            }
        }
        setCrop({ ...start, w: 0, h: 0 })
        setDrag(base)
    }
    function move(e: PointerEvent) {
        if (!drag) {
            if (active && !crop) {
                const pos = point(e)
                setPointer(pos)
                if (session) {
                    const target = document
                        .elementsFromPoint(pos.x, pos.y)
                        .find((el) =>
                            el.matches(
                                '.blog-prose :is(p,pre,img,video,h2,h3,blockquote), #projects :is(article, [data-tile-art], p, h3, li)'
                            )
                        )
                    const r = target?.getBoundingClientRect()
                    setSnap(
                        r
                            ? bounds([
                                  {
                                      x: Math.max(0, Math.floor(r.left)),
                                      y: Math.max(0, Math.floor(r.top))
                                  },
                                  {
                                      x: Math.min(innerWidth, Math.ceil(r.right)),
                                      y: Math.min(innerHeight, Math.ceil(r.bottom))
                                  }
                              ])
                            : undefined
                    )
                }
            }
            return
        }
        const p = point(e),
            { start, box, handle, mark, id } = drag
        const dx = p.x - start.x,
            dy = p.y - start.y
        if (mark) {
            const points =
                id >= 0
                    ? marks[id].points.map((q) =>
                          handle === 'resize' && box
                              ? {
                                    x: q.x + (dx * (q.x - box.x)) / box.w,
                                    y: q.y + (dy * (q.y - box.y)) / box.h
                                }
                              : { x: q.x + dx, y: q.y + dy }
                      )
                    : mark.tool === 'pen' || mark.tool === 'highlight'
                      ? [...mark.points, p]
                      : [start, p]
            setDrag({ ...drag, mark: { ...mark, points } })
        } else if (!box) setCrop(bounds([start, p]))
        else if (handle === 'move')
            setCrop({
                ...box,
                x: clamp(box.x + dx, screen.w - box.w),
                y: clamp(box.y + dy, screen.h - box.h)
            })
        else
            setCrop(
                bounds([
                    {
                        x: handle.includes('w') ? p.x : box.x,
                        y: handle.includes('n') ? p.y : box.y
                    },
                    {
                        x: handle.includes('e') ? p.x : box.x + box.w,
                        y: handle.includes('s') ? p.y : box.y + box.h
                    }
                ])
            )
    }
    function up() {
        if (!drag) return
        if (drag.mark) {
            commit(visible)
            select(drag.id)
        } else if (!crop?.w || !crop.h) setCrop(drag.box ?? snap)
        if (!drag.box && !drag.mark && ((crop?.w && crop.h) || snap)) {
            const chosen = crop?.w && crop.h ? crop : snap
            if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
                flash.current?.animate([{ opacity: 0.16 }, { opacity: 0 }], { duration: 140 })
            void shutter.current?.play().catch(() => setMessage('Sound unavailable'))
            if (chosen && session?.mode === 'record') {
                session.record(chosen)
                return
            }
            if (chosen && session?.mode === 'ocr') void action('Copy text', chosen)
        }
        setDrag(undefined)
    }
    async function action(label: string, region = crop) {
        if (label === 'Cancel') {
            reset()
            return
        }
        if (!region || !canvas.current || working) return
        if (label === 'Record') {
            session?.record(region)
            return
        }
        setWorking(true)
        try {
            if (source && !frame.current) frame.current = await source
            if (!canvas.current || !frame.current) return
            const out = document.createElement('canvas')
            out.width = region.w
            out.height = region.h
            const flat = out.getContext('2d')
            flat?.drawImage(frame.current, -region.x, -region.y)
            flat?.drawImage(canvas.current, -region.x, -region.y)
            if (label === 'Copy text') {
                setMessage('Reading text…')
                const token = generation.current
                const text = await readText(out)
                if (token !== generation.current) return
                if (!text) {
                    setMessage('No text found. Adjust your region.')
                    return
                }
                try {
                    await navigator.clipboard.writeText(text)
                    reset(false, 'Text copied')
                } catch {
                    if (session) {
                        session.read(text)
                        reset()
                    } else setMessage(text)
                }
                return
            }
            let result = label === 'Pin' ? 'Pinned' : 'Copied'
            if (label === 'Copy' || label === 'Accept') {
                const data = new Promise<Blob>((resolve, reject) =>
                    out.toBlob((b) => (b ? resolve(b) : reject()))
                )
                await navigator.clipboard.write([new ClipboardItem({ 'image/png': data })])
            }
            if (['Accept', 'Save', 'Save as'].includes(label)) {
                const saved = await saveImage(out, label === 'Save as')
                if (!saved) return
                result = label === 'Accept' ? 'Copied and downloaded' : saved
            }
            if (session)
                out.toBlob((blob) => {
                    if (blob) session.remember(blob, label === 'Pin')
                })
            reset(false, result)
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') return
            setMessage(
                label === 'Copy text'
                    ? 'OCR failed. Check your connection.'
                    : label.startsWith('Save')
                      ? 'Could not save this image.'
                      : 'Could not copy. Try Save instead.'
            )
        } finally {
            setWorking(false)
        }
    }
    useEffect(() => {
        function key(e: KeyboardEvent) {
            if (!active || drag) return
            const k = e.key.toLowerCase()
            if (k === 'escape') {
                reset()
                return
            }
            if (working) return
            if (!crop && k === 'z') {
                setLoupe(!loupe)
                return
            }
            if (!crop && k === 'c' && pointer) {
                void copyColour(pointer)
                return
            }
            if (!crop && k === 'f') {
                setCrop({ x: 0, y: 0, ...screen })
                return
            }
            if (!crop) return
            if (e.ctrlKey || e.metaKey) {
                if (k === 't' || (session && ['p', 'r'].includes(k))) {
                    e.preventDefault()
                    void action(k === 't' ? 'Copy text' : k === 'p' ? 'Pin' : 'Record')
                    return
                }
                if (!['z', 'c', 's', 'y'].includes(k)) return
                e.preventDefault()
                if (k === 'z' || k === 'y') choose(e.shiftKey || k === 'y' ? 'redo' : 'undo')
                else void action(k === 'c' ? 'Copy' : e.shiftKey ? 'Save as' : 'Save')
            } else if (k === 'enter' && !(e.target instanceof HTMLButtonElement))
                void action('Accept')
            else if (k === 'delete' && selected >= 0) commit(marks.filter((_, i) => i !== selected))
            else if (k === 's') choose('region')
            else if (k.startsWith('arrow') && !(e.target instanceof HTMLInputElement)) {
                e.preventDefault()
                const step = e.shiftKey ? 10 : 1,
                    dx = k === 'arrowleft' ? -step : k === 'arrowright' ? step : 0,
                    dy = k === 'arrowup' ? -step : k === 'arrowdown' ? step : 0
                if (selected >= 0) {
                    commit(
                        marks.map((m, i) =>
                            i === selected
                                ? {
                                      ...m,
                                      points: m.points.map((p) => ({ x: p.x + dx, y: p.y + dy }))
                                  }
                                : m
                        )
                    )
                    select(selected)
                } else
                    setCrop({
                        ...crop,
                        x: clamp(crop.x + dx, screen.w - crop.w),
                        y: clamp(crop.y + dy, screen.h - crop.h)
                    })
            }
        }
        window.addEventListener('keydown', key)
        return () => window.removeEventListener('keydown', key)
    })
    const mid = crop ? crop.x + crop.w / 2 : 0
    const box = selected >= 0 && visible[selected] ? bounds(visible[selected].points) : null
    return (
        <main
            className={cn(
                'fixed inset-0 isolate z-[9999] overflow-hidden text-[13px] leading-none text-white select-none',
                !session && 'bg-black'
            )}
        >
            <canvas
                ref={canvas}
                width={screen.w}
                height={screen.h}
                className={cn(
                    'touch-none',
                    active && (tool === 'select' ? 'cursor-default' : 'cursor-crosshair')
                )}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={() => setDrag(undefined)}
            />
            <div ref={flash} className='pointer-events-none absolute inset-0 bg-white opacity-0' />
            {active && !crop && snap && session?.mode !== 'color' && (
                <div
                    className='pointer-events-none absolute border border-[#fe5101] bg-[#fe5101]/10'
                    style={{ left: snap.x, top: snap.y, width: snap.w, height: snap.h }}
                />
            )}
            {active && !crop && pointer && loupe && (!session || ready) && (
                <div
                    className='pointer-events-none absolute z-10 rounded-lg bg-black p-1 text-center font-mono'
                    style={{
                        left: pointer.x + 150 > screen.w ? pointer.x - 146 : pointer.x + 16,
                        top: pointer.y + 170 > screen.h ? pointer.y - 164 : pointer.y + 16
                    }}
                >
                    <canvas ref={magnifier} width={120} height={120} />
                    <div className='py-2'>{hex}</div>
                </div>
            )}
            {!active ? (
                <div className='absolute inset-0 grid place-items-center bg-black/30'>
                    <button
                        disabled={!screen.w}
                        className='flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#040404] px-4 py-3 text-sm shadow-xl hover:bg-neutral-900 focus-visible:bg-neutral-800'
                        onClick={() => reset(true)}
                    >
                        <svg width='16' height='16' fill='#fe5101'>
                            <path d={EDITOR_ICONS.region.join(' ')} />
                        </svg>
                        Capture region
                    </button>
                </div>
            ) : !crop ? (
                <div className='pointer-events-none absolute inset-0 bg-black/40'>
                    <div
                        className={cn(
                            panel,
                            'pointer-events-auto bottom-6 left-1/2 gap-4 px-4 py-3'
                        )}
                    >
                        <span>
                            {session?.mode === 'color'
                                ? 'Click to copy colour'
                                : session?.mode === 'ocr'
                                  ? 'Select text to copy'
                                  : session?.mode === 'record'
                                    ? 'Select region to record'
                                    : 'Drag to select a region'}
                        </span>
                        <button onClick={() => setLoupe(!loupe)}>Z　Loupe</button>
                        {pointer && (
                            <button onClick={() => void copyColour(pointer)}>C　Colour</button>
                        )}
                        <button onClick={() => setCrop({ x: 0, y: 0, ...screen })}>
                            F　Fullscreen
                        </button>
                        <button onClick={() => reset()}>Esc　Cancel</button>
                    </div>
                </div>
            ) : (
                <>
                    <div
                        className='pointer-events-none absolute border border-[#fe5101] shadow-[0_0_0_9999px_#0007]'
                        style={{ left: crop.x, top: crop.y, width: crop.w, height: crop.h }}
                    >
                        {[0, 1, 2, 3, 5, 6, 7, 8].map((i) => (
                            <i
                                key={i}
                                className='absolute size-2 -translate-1/2 rounded-full bg-white shadow'
                                style={{
                                    left: (i % 3) * 50 + '%',
                                    top: Math.floor(i / 3) * 50 + '%'
                                }}
                            />
                        ))}
                    </div>
                    {box && (
                        <div
                            className='pointer-events-none absolute border border-dashed border-white'
                            style={{
                                left: box.x - 3,
                                top: box.y - 3,
                                width: box.w + 6,
                                height: box.h + 6
                            }}
                        >
                            <i className='absolute -right-1 -bottom-1 size-2 bg-white' />
                        </div>
                    )}
                    {drag && !drag.mark ? (
                        <span
                            className='absolute rounded bg-black p-2'
                            style={{ left: crop.x, top: Math.max(0, crop.y - 32) }}
                        >
                            {crop.w} × {crop.h}
                        </span>
                    ) : (
                        <>
                            <div
                                className={cn(panel, 'flex-col items-start gap-1.5')}
                                style={{
                                    left: center(mid, 608, screen.w),
                                    top: crop.y >= 98 ? crop.y - 96 : 6
                                }}
                            >
                                <div className='flex gap-0.5'>
                                    {(Object.keys(EDITOR_ICONS) as EditorIcon[]).map((icon) => (
                                        <button
                                            key={icon}
                                            title={icon[0].toUpperCase() + icon.slice(1)}
                                            aria-label={icon}
                                            aria-pressed={tool === icon}
                                            disabled={
                                                (icon === 'undo' && !index) ||
                                                (icon === 'redo' && index === history.length - 1) ||
                                                (icon === 'clear' && !marks.length)
                                            }
                                            className={cn(
                                                'grid size-[30px] place-items-center disabled:opacity-40 aria-pressed:bg-[#fe510124] aria-pressed:text-[#fe5101]',
                                                icon === 'undo' && 'ml-3'
                                            )}
                                            onClick={() => choose(icon)}
                                        >
                                            <svg width='16' height='16' fill='currentColor'>
                                                {EDITOR_ICONS[icon].map((d) => (
                                                    <path key={d} d={d} fillRule='evenodd' />
                                                ))}
                                            </svg>
                                        </button>
                                    ))}
                                </div>
                                <div className='flex w-max items-center border-t border-white/10 pt-1.5'>
                                    {colors.map((c) => (
                                        <button
                                            key={c}
                                            aria-label={c}
                                            aria-pressed={color === c}
                                            className='grid size-7 place-items-center aria-pressed:bg-[#fe510124]'
                                            onClick={() => setColor(c)}
                                        >
                                            <i
                                                className='size-3.5 rounded-[4px] border border-white/10'
                                                style={{ background: c }}
                                            />
                                        </button>
                                    ))}
                                    <label className='ml-3 flex items-center gap-2 border-l border-white/10 pl-3'>
                                        Size
                                        <input
                                            className='w-[84px] accent-[#fe5101]'
                                            type='range'
                                            min='1'
                                            max='12'
                                            value={size}
                                            onChange={(e) => setSize(+e.target.value)}
                                        />
                                        <span className='w-10 text-neutral-200'>{size} px</span>
                                    </label>
                                    <label className='ml-3 flex items-center gap-2'>
                                        Opacity
                                        <input
                                            className='w-[84px] accent-[#fe5101]'
                                            type='range'
                                            min='1'
                                            max='100'
                                            value={opacity}
                                            onChange={(e) => setOpacity(+e.target.value)}
                                        />
                                        <span className='w-10 text-neutral-200'>{opacity}%</span>
                                    </label>
                                </div>
                            </div>
                            <div
                                className={panel}
                                style={{
                                    left: center(mid, 650, screen.w),
                                    top: Math.min(
                                        screen.h - 50,
                                        Math.max(100, crop.y + crop.h + 10)
                                    )
                                }}
                            >
                                <span className='px-2 text-neutral-200'>
                                    {crop.w} × {crop.h}
                                </span>
                                {[
                                    'Accept',
                                    'Cancel',
                                    'Save',
                                    'Save as',
                                    'Copy',
                                    'Copy text',
                                    ...(session ? ['Record', 'Pin'] : [])
                                ].map((label) => (
                                    <button
                                        key={label}
                                        className={cn(
                                            'h-7 px-2.5 font-medium',
                                            label === 'Accept' &&
                                                'bg-[#fe5101] text-white hover:bg-orange-600!'
                                        )}
                                        disabled={working && label !== 'Cancel'}
                                        onClick={() => void action(label)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </>
            )}
            {message && (
                <output className='pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 rounded-lg bg-black p-3'>
                    {message}
                </output>
            )}
        </main>
    )
}
