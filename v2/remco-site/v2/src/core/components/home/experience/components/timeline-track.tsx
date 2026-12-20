'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

import { startStory, type StoryList } from '../utils/story-motion'

type Props = {
    initialOpen: number
    children: ReactNode
}

type Roles = {
    open: number
    toggle: (index: number) => void
}

const RolesContext = createContext<Roles>({ open: -1, toggle: () => {} })

/**
 * @name useRoles
 * @description Reads which timeline role is expanded and the toggle that keeps at most one open.
 * @example const { open, toggle } = useRoles();
 */
export function useRoles() {
    return useContext(RolesContext)
}

export function TimelineTrack({ initialOpen, children }: Props) {
    const ref = useRef<HTMLOListElement>(null)
    const [open, setOpen] = useState(initialOpen)

    function toggle(index: number) {
        setOpen((current) => (current === index ? -1 : index))
    }

    useEffect(() => {
        const list = ref.current as StoryList | null
        if (!list) return
        return list.storyStop ?? startStory(list)
    }, [])

    return (
        <RolesContext value={{ open, toggle }}>
            <ol ref={ref} id='story' suppressHydrationWarning>
                {children}
            </ol>
            <script
                dangerouslySetInnerHTML={{
                    __html: `(${startStory})(document.getElementById('story'))`
                }}
                suppressHydrationWarning
                type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
            />
        </RolesContext>
    )
}
