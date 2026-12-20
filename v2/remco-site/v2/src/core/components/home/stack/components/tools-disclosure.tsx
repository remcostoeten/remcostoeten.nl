'use client'

import { useId, useState } from 'react'

type Props = {
    lead: React.ReactNode
    children: React.ReactNode
}

export function ToolsDisclosure({ lead, children }: Props) {
    const [open, setOpen] = useState(false)
    const panelId = useId()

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
                            onClick={() => setOpen((current) => !current)}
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
            <div
                className='grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-out data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-none'
                data-open={open ? '' : undefined}
                id={panelId}
                inert={!open}
            >
                <div className='overflow-hidden'>
                    <div className='mt-4'>{children}</div>
                </div>
            </div>
        </>
    )
}
