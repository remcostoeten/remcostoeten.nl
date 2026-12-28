'use client'

import { useEffect, useRef, useState } from 'react'

import {
    AnimatePresence,
    motion,
    MotionConfig,
    useDragControls,
    type Transition
} from 'motion/react'

import { AnimatedHeartIcon } from '@/core/components/packages/animated-icons/icons/heart'

import { FavoriteNote } from './favorite-note'
import { KeyCap } from './key-cap'

export type FavoriteEvent = {
    id: string
    name: string
    key: number
}

type Props = {
    last: FavoriteEvent | null
    isFavorite: (id: string) => boolean
    noteFor: (id: string) => string
    onNote: (id: string, message: string) => void
}

const easeOut = [0.23, 1, 0.32, 1] as const
const alive: Transition = { type: 'spring', duration: 0.5, bounce: 0.15 }
const morph: Transition = { type: 'spring', duration: 0.45, bounce: 0.12 }
const stay = 6000
const thanksStay = 1600

/**
 * @name FavoriteToast
 * @description Island toast after a favorite: rises from the bottom with a spring, asks for a note that is kept in this browser, morphs into a confirmation pill after saving and leaves downward. Swipe it down or press Escape to close. With reduced motion it fades instead of moving.
 * @example
 * <FavoriteToast isFavorite={has} last={last} noteFor={noteOf} onNote={save} />
 */
export function FavoriteToast({ last, isFavorite, noteFor, onNote }: Props) {
    const drag = useDragControls()
    const [item, setItem] = useState<FavoriteEvent | null>(null)
    const [open, setOpen] = useState(false)
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)
    const toastRef = useRef<HTMLDivElement>(null)
    const originRef = useRef<Element | null>(null)
    const keyboardRef = useRef(false)
    const held = hovered || focused
    const [touched, setTouched] = useState(false)
    const [sentFor, setSentFor] = useState<number | null>(null)
    const shown = open && item !== null && isFavorite(item.id)
    const sent = item !== null && sentFor === item.key

    useEffect(() => {
        if (!last || touched) return
        const origin = document.activeElement
        originRef.current = origin
        keyboardRef.current =
            !origin || origin === document.body || origin.matches(':focus-visible')
        setItem(last)
        setOpen(true)
    }, [last])

    useEffect(() => {
        if (!shown || held || touched) return
        const timer = window.setTimeout(close, stay)
        return () => window.clearTimeout(timer)
    }, [shown, held, touched, item?.key])

    useEffect(() => {
        if (!sent) return
        const timer = window.setTimeout(close, thanksStay)
        return () => window.clearTimeout(timer)
    }, [sent])

    function returnFocus() {
        if (!toastRef.current?.contains(document.activeElement)) return
        const origin = originRef.current
        if (origin instanceof HTMLElement) origin.focus({ preventScroll: true })
    }

    function close() {
        returnFocus()
        setFocused(false)
        setHovered(false)
        setOpen(false)
        setTouched(false)
    }

    return (
        <MotionConfig reducedMotion='user'>
            <AnimatePresence>
                {shown ? (
                    <motion.div
                        animate={{ y: 0, opacity: 1, scale: 1, filter: 'blur(0px)' }}
                        aria-live='polite'
                        className='fixed bottom-6 left-1/2 z-40 origin-bottom touch-none'
                        drag='y'
                        dragConstraints={{ top: 0, bottom: 0 }}
                        dragControls={drag}
                        dragElastic={{ top: 0.08, bottom: 0.7 }}
                        dragListener={false}
                        exit={{
                            y: 24,
                            opacity: 0,
                            scale: 0.98,
                            filter: 'blur(2px)',
                            transition: { duration: 0.2, ease: easeOut }
                        }}
                        initial={{ y: '100%', opacity: 0, scale: 0.96, filter: 'blur(2px)' }}
                        key='favorite-toast'
                        onDragEnd={(_, info) => {
                            if (info.offset.y > 48 || (info.offset.y > 8 && info.velocity.y > 110))
                                close()
                        }}
                        onBlur={(event) => {
                            if (!event.currentTarget.contains(event.relatedTarget))
                                setFocused(false)
                        }}
                        onFocus={() => {
                            if (keyboardRef.current) setFocused(true)
                        }}
                        onInput={() => setTouched(true)}
                        onKeyDown={(event) => {
                            if (event.key !== 'Escape') return
                            event.stopPropagation()
                            close()
                        }}
                        onPointerEnter={() => setHovered(true)}
                        onPointerLeave={() => setHovered(false)}
                        ref={toastRef}
                        style={{ x: '-50%' }}
                        transition={alive}
                    >
                        <motion.div
                            className='overflow-hidden border border-(--color-border-subtle) bg-(--color-card-bg)'
                            layout
                            style={{
                                borderRadius: 8,
                                boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.2)'
                            }}
                            transition={morph}
                        >
                            <AnimatePresence initial={false} mode='popLayout'>
                                {sent ? (
                                    <motion.p
                                        animate={{ opacity: 1, filter: 'blur(0px)' }}
                                        className='flex h-10 items-center gap-2 px-4 text-sm whitespace-nowrap text-foreground'
                                        initial={{ opacity: 0, filter: 'blur(2px)' }}
                                        key='thanks'
                                        layout='position'
                                        transition={{ duration: 0.25, ease: easeOut, delay: 0.08 }}
                                    >
                                        <AnimatedHeartIcon
                                            className='text-foreground'
                                            filled
                                            size={16}
                                        />
                                        Saved in this browser
                                    </motion.p>
                                ) : (
                                    <motion.div
                                        className='w-[min(400px,calc(100vw-32px))]'
                                        exit={{
                                            opacity: 0,
                                            filter: 'blur(2px)',
                                            transition: { duration: 0.12 }
                                        }}
                                        key='note'
                                        layout='position'
                                    >
                                        <div
                                            className='flex h-10 cursor-grab items-center gap-2.5 pr-1 pl-3 whitespace-nowrap active:cursor-grabbing'
                                            onPointerDown={(event) => drag.start(event)}
                                        >
                                            <AnimatedHeartIcon
                                                className='shrink-0 text-foreground'
                                                filled
                                                size={16}
                                            />
                                            <span
                                                className='min-w-0 truncate text-sm text-foreground transition-[opacity,translate,filter] duration-300 ease-(--ease-out-quint) starting:translate-y-1 starting:opacity-0 starting:blur-[2px]'
                                                key={item.key}
                                            >
                                                {item.name}
                                            </span>
                                            <button
                                                className='ml-auto flex h-8 cursor-pointer items-center gap-2 rounded-sm px-2.5 text-sm text-foreground transition-[background-color,scale] duration-150 ease-out outline-none hover:bg-foreground/8 focus-visible:bg-foreground/10 active:scale-[0.97]'
                                                onClick={close}
                                                onPointerDown={(event) => event.stopPropagation()}
                                                type='button'
                                            >
                                                Close
                                                <KeyCap>Esc</KeyCap>
                                            </button>
                                        </div>
                                        <div className='border-t border-(--color-border-subtle) p-3'>
                                            <div
                                                className='transition-[opacity,filter] duration-200 ease-(--ease-out-quint) starting:opacity-0 starting:blur-[2px]'
                                                key={item.key}
                                            >
                                                <FavoriteNote
                                                    initial={noteFor(item.id)}
                                                    label={`What do you like about ${item.name}?`}
                                                    onSend={(message) => {
                                                        onNote(item.id, message)
                                                        returnFocus()
                                                        setSentFor(item.key)
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </motion.div>
                ) : null}
            </AnimatePresence>
        </MotionConfig>
    )
}
