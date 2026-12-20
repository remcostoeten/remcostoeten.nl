'use client'

import { cloneElement, createContext, isValidElement, use, useId, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'

type CollapsibleState = {
    open: boolean
    toggle: () => void
    contentId: string
}

const CollapsibleContext = createContext<CollapsibleState | null>(null)

function useCollapsible() {
    const state = use(CollapsibleContext)
    if (!state) throw new Error('Collapsible parts must render inside <Collapsible>')
    return state
}

type RootProps = {
    defaultOpen?: boolean
    children: ReactNode
}

export function Collapsible({ defaultOpen = false, children }: RootProps) {
    const [open, setOpen] = useState(defaultOpen)
    const contentId = useId()
    return (
        <CollapsibleContext value={{ open, toggle: () => setOpen((value) => !value), contentId }}>
            <div data-state={open ? 'open' : 'closed'}>{children}</div>
        </CollapsibleContext>
    )
}

type TriggerProps = {
    asChild?: boolean
    children: ReactNode
}

export function CollapsibleTrigger({ asChild, children }: TriggerProps) {
    const { open, toggle, contentId } = useCollapsible()
    const triggerProps = {
        'aria-expanded': open,
        'aria-controls': contentId,
        onClick: toggle
    }
    if (asChild && isValidElement(children)) {
        return cloneElement(children as ReactElement<typeof triggerProps>, triggerProps)
    }
    return (
        <button type='button' {...triggerProps}>
            {children}
        </button>
    )
}

type ContentProps = {
    children: ReactNode
}

export function CollapsibleContent({ children }: ContentProps) {
    const { open, contentId } = useCollapsible()
    return (
        <div hidden={!open} id={contentId}>
            {open ? children : null}
        </div>
    )
}
