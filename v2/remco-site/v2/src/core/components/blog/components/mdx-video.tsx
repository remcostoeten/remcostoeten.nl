'use client'

import { useEffect, useId, useRef } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { noop } from '@/core/utils/noop'

type Props = React.ComponentProps<'video'> & {
    description: string
}

export function MdxVideo({ className: _className, autoPlay, description, ...props }: Props) {
    const captionId = useId()
    const ref = useRef<HTMLVideoElement>(null)
    const reduced = useReducedMotion()

    useEffect(() => {
        const video = ref.current
        if (!video || !autoPlay) return
        if (reduced) {
            video.pause()
            return
        }
        video.play().catch(noop)
    }, [autoPlay, reduced])

    return (
        <figure>
            <video
                aria-describedby={captionId}
                className='blog-video'
                controls
                playsInline
                preload='metadata'
                ref={ref}
                {...props}
            />
            <figcaption className='mt-2 text-xs leading-5 text-muted-foreground' id={captionId}>
                {description}
            </figcaption>
        </figure>
    )
}
