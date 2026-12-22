import type { ReactNode, Ref } from 'react'

type Props = {
    id: string
    open: boolean
    children: ReactNode
    ref?: Ref<HTMLDivElement>
}

/**
 * @name SlidePanel
 * @description Collapsible block for use with usePanelMotion. Its layout height changes at once and the motion comes from the hook.
 * @example
 * <SlidePanel id={panelId} open={open} ref={panelRef}>{children}</SlidePanel>
 */
export function SlidePanel({ id, open, children, ref }: Props) {
    return (
        <div
            className='group/panel h-0 opacity-0 transition-opacity duration-300 ease-out data-open:h-auto data-open:opacity-100 motion-reduce:transition-none'
            data-open={open ? '' : undefined}
            id={id}
            inert={!open}
            ref={ref}
        >
            <div className='flow-root group-not-data-open/panel:[clip-path:inset(0_0_100%_0)]'>
                {children}
            </div>
        </div>
    )
}
