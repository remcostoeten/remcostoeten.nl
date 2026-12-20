'use client'

import { useRef, useState, type SubmitEvent } from 'react'

import { motion } from 'motion/react'

type Lane = 'To read' | 'Reading' | 'Finished'

type Book = {
    title: string
    author: string
    tag: string
    lane: Lane
}

const lanes: readonly { name: Lane; dot: string }[] = [
    { name: 'To read', dot: 'bg-neutral-500' },
    { name: 'Reading', dot: 'bg-blue-500' },
    { name: 'Finished', dot: 'bg-emerald-500' }
]

const books: readonly Book[] = [
    {
        title: 'A Pattern Language',
        author: 'Christopher Alexander',
        tag: 'Design',
        lane: 'To read'
    },
    { title: 'Shape Up', author: 'Ryan Singer', tag: 'Software', lane: 'To read' },
    {
        title: 'The Timeless Way of Building',
        author: 'Christopher Alexander',
        tag: 'Design',
        lane: 'Reading'
    },
    { title: 'Thinking in Systems', author: 'Donella Meadows', tag: 'Systems', lane: 'Reading' },
    { title: 'How to Take Smart Notes', author: 'Sönke Ahrens', tag: 'Writing', lane: 'Finished' }
]

const move = { type: 'spring', duration: 0.28, bounce: 0.1 } as const

export function Board() {
    const [cards, setCards] = useState(books)
    const [draft, setDraft] = useState('')
    const [held, setHeld] = useState<string | null>(null)
    const columns = useRef<HTMLDivElement>(null)
    const dragged = useRef(false)

    function place(title: string, lane: Lane) {
        setCards((current) => {
            const card = current.find((item) => item.title === title)
            if (!card || card.lane === lane) return current
            return [...current.filter((item) => item !== card), { ...card, lane }]
        })
    }

    function drop(title: string) {
        const card = columns.current?.querySelector(`[data-card="${CSS.escape(title)}"]`)
        if (!card || !columns.current) return
        const box = card.getBoundingClientRect()
        const middle = box.left + box.width / 2
        const index = Array.from(columns.current.children).findIndex((column) => {
            const { left, right } = column.getBoundingClientRect()
            return middle >= left && middle <= right
        })
        if (index >= 0) place(title, lanes[index].name)
    }

    function add(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const title = draft.trim()
        if (!title || cards.some((card) => card.title === title)) return
        setCards((current) => [...current, { title, author: '', tag: '', lane: 'To read' }])
        setDraft('')
    }

    return (
        <div className='p-4 max-sm:p-2.5'>
            <div className='mb-3 flex items-center gap-2 text-[13px]'>
                <span className='font-medium'>Books</span>
                <span className='text-xs text-muted-foreground'>{cards.length} notes</span>
                <form className='ml-auto' onSubmit={add}>
                    <input
                        aria-label='New note title'
                        autoComplete='off'
                        className='w-40 rounded border border-(--color-border-subtle) bg-transparent px-2 py-1 text-xs transition-colors duration-150 outline-none placeholder:text-muted-foreground focus:border-foreground/40'
                        maxLength={40}
                        name='title'
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder='New note, then Enter'
                        value={draft}
                    />
                </form>
            </div>
            <div className='grid min-h-56 grid-cols-3 gap-3 max-sm:gap-1.5' ref={columns}>
                {lanes.map((lane, index) => {
                    const inLane = cards.filter((card) => card.lane === lane.name)
                    return (
                        <div className='min-w-0' key={lane.name}>
                            <p className='mb-2 flex items-center gap-2 border-b border-(--color-border-subtle) pb-2 text-xs max-sm:gap-1.5'>
                                <span className={`size-1.5 rounded-full ${lane.dot}`} />
                                {lane.name}
                                <span className='text-muted-foreground'>{inLane.length}</span>
                            </p>
                            <div className='flex flex-col gap-2'>
                                {inLane.map((card) => (
                                    <motion.button
                                        aria-label={`${card.title}, in ${lane.name}. Move to ${lanes[(index + 1) % 3].name}`}
                                        className='relative cursor-grab rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) p-2.5 text-left transition-colors duration-150 outline-none hover:border-foreground/30 focus-visible:border-foreground/50 active:cursor-grabbing max-sm:p-2'
                                        data-card={card.title}
                                        drag
                                        dragMomentum={false}
                                        dragSnapToOrigin
                                        key={card.title}
                                        layout='position'
                                        layoutId={`book-${card.title}`}
                                        onClick={() => {
                                            if (dragged.current) return
                                            place(card.title, lanes[(index + 1) % 3].name)
                                        }}
                                        onDragEnd={() => {
                                            setHeld(null)
                                            drop(card.title)
                                        }}
                                        onDragStart={() => {
                                            dragged.current = true
                                            setHeld(card.title)
                                        }}
                                        onPointerDown={() => {
                                            dragged.current = false
                                        }}
                                        onKeyDown={() => {
                                            dragged.current = false
                                        }}
                                        style={{
                                            touchAction: 'pan-y',
                                            zIndex: held === card.title ? 10 : 1
                                        }}
                                        transition={move}
                                        type='button'
                                    >
                                        <span className='block text-xs font-medium text-pretty max-sm:text-[11px]'>
                                            {card.title}
                                        </span>
                                        {card.author ? (
                                            <span className='mt-0.5 block truncate text-[11px] text-muted-foreground'>
                                                {card.author}
                                            </span>
                                        ) : null}
                                        {card.tag ? (
                                            <span className='mt-1.5 block text-[10px] text-muted-foreground'>
                                                {card.tag}
                                            </span>
                                        ) : null}
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
