'use client'

import { useEffect, useRef } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { noop } from '@/core/utils/noop'

type Props = React.ComponentProps<'video'>

export function MdxVideo({ className: _className, autoPlay, ...props }: Props) {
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
        <video
            className='blog-video'
            controls
            playsInline
            preload='metadata'
            ref={ref}
            {...props}
        />
    )
}
