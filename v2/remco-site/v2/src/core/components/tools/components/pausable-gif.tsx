'use client'

import { useRef, useState } from 'react'

import { Pause, Play } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { cn } from '@/core/utils/cn'

type Props = {
    src: string
    alt: string
    className?: string
}

export function PausableGif({ src, alt, className }: Props) {
    const still = useReducedMotion()
    const [choice, setChoice] = useState<boolean | null>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const paused = choice ?? still

    function drawFirstFrame(image: HTMLImageElement) {
        const canvas = canvasRef.current
        if (!canvas) return
        canvas.width = image.naturalWidth
        canvas.height = image.naturalHeight
        canvas.getContext('2d')?.drawImage(image, 0, 0)
    }

    return (
        <div className='flex w-fit max-w-full flex-col items-start gap-1'>
            <img
                src={src}
                alt={alt}
                onLoad={(event) => drawFirstFrame(event.currentTarget)}
                className={cn(className, paused && 'hidden')}
            />
            <canvas
                ref={canvasRef}
                role='img'
                aria-label={alt}
                className={cn(className, !paused && 'hidden')}
            />
            <Button
                variant='ghost'
                size='sm'
                className='h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground'
                onClick={() => setChoice(!paused)}
            >
                {paused ? (
                    <Play aria-hidden className='size-3.5' />
                ) : (
                    <Pause aria-hidden className='size-3.5' />
                )}
                {paused ? 'Play GIF' : 'Pause GIF'}
            </Button>
        </div>
    )
}
