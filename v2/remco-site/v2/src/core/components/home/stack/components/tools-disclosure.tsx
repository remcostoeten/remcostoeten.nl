'use client'

import { useId, useRef, useState, type MouseEvent } from 'react'

import { SlidePanel } from '@/core/components/ui/slide-panel'
import { usePanelMotion } from '@/core/hooks/use-panel-motion'

type Props = {
    lead: React.ReactNode
    children: React.ReactNode
}

export function ToolsDisclosure({ lead, children }: Props) {
    const [open, setOpen] = useState(false)
    const panelId = useId()
    const panelRef = useRef<HTMLDivElement>(null)
    const recordPanels = usePanelMotion(open)

    function toggle(event: MouseEvent<HTMLButtonElement>) {
        if (panelRef.current) recordPanels(event.currentTarget, [panelRef.current])
        setOpen(!open)
    }

    return (
        <>
            <div className='mb-2 text-sm'>
                <p className='mb-2 leading-[2] text-muted-foreground'>
                    {lead}
                    <br />
                    <span className='block'>
                        <button
                            aria-controls={panelId}
                            aria-expanded={open}
                            className='group inline-flex cursor-pointer items-center gap-1.5 rounded-sm border bg-(--color-button-bg) px-2 py-1 align-middle text-xs font-medium text-foreground transition-colors outline-none hover:bg-(--color-button-bg-hover) focus-visible:bg-(--color-button-bg-hover)'
                            onClick={toggle}
                            type='button'
                        >
                            <span>{open ? 'Show Less' : 'Show All'}</span>
                            <svg
                                aria-hidden='true'
                                className='size-2.5 shrink-0 transition-transform duration-300 ease-out group-aria-expanded:rotate-180 motion-reduce:transition-none'
                                fill='none'
                                stroke='currentColor'
                                strokeLinecap='round'
                                strokeWidth='1.25'
                                viewBox='0 0 10 10'
                            >
                                <path d='M1 5 H9' />
                                <path
                                    className='origin-center transition-transform duration-300 ease-out [transform-box:fill-box] group-aria-expanded:scale-y-0 motion-reduce:transition-none'
                                    d='M5 1 V9'
                                />
                            </svg>
                        </button>
                    </span>
                </p>
            </div>
            <SlidePanel id={panelId} open={open} ref={panelRef}>
                <div className='mt-4'>{children}</div>
            </SlidePanel>
        </>
    )
}
