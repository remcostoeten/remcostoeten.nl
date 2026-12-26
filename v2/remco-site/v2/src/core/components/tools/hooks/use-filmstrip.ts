'use client'

import { useEffect, type RefObject } from 'react'

import { noop } from '@/core/utils/noop'

const MAX_FRAMES = 40

function settle(target: HTMLVideoElement, event: 'loadeddata' | 'seeked') {
    return new Promise<void>((resolve, reject) => {
        function done() {
            target.removeEventListener('error', fail)
            resolve()
        }
        function fail() {
            target.removeEventListener(event, done)
            reject(new Error('Video could not be decoded'))
        }
        target.addEventListener(event, done, { once: true })
        target.addEventListener('error', fail, { once: true })
    })
}

function cover(video: HTMLVideoElement, tileWidth: number, tileHeight: number) {
    const sourceRatio = video.videoWidth / video.videoHeight
    const tileRatio = tileWidth / tileHeight
    if (sourceRatio > tileRatio) {
        const width = video.videoHeight * tileRatio
        return { x: (video.videoWidth - width) / 2, y: 0, width, height: video.videoHeight }
    }
    const height = video.videoWidth / tileRatio
    return { x: 0, y: (video.videoHeight - height) / 2, width: video.videoWidth, height }
}

/**
 * @name useFilmstrip
 * @description Draws evenly spaced frames of a video into a canvas, left to right, so a timeline shows what happens where. It decodes in a hidden video element and redraws when the width changes.
 * @example useFilmstrip(canvasRef, fileUrl, duration, width)
 */
export function useFilmstrip(
    canvasRef: RefObject<HTMLCanvasElement | null>,
    url: string,
    duration: number,
    width: number
) {
    useEffect(() => {
        const canvas = canvasRef.current
        const context = canvas?.getContext('2d')
        if (!canvas || !context || duration <= 0 || width <= 0) return
        const video = document.createElement('video')
        let stopped = false
        video.muted = true
        video.playsInline = true
        video.preload = 'auto'
        video.src = url

        async function draw() {
            if (!canvas || !context) return
            await settle(video, 'loadeddata')
            if (stopped || !video.videoWidth || !video.videoHeight) return
            const ratio = Math.min(devicePixelRatio || 1, 2)
            const height = canvas.clientHeight
            canvas.width = Math.round(width * ratio)
            canvas.height = Math.round(height * ratio)
            const natural = height * (video.videoWidth / video.videoHeight)
            const count = Math.min(MAX_FRAMES, Math.max(1, Math.ceil(width / natural)))
            const tile = canvas.width / count
            for (let index = 0; index < count; index++) {
                video.currentTime = Math.min(duration - 0.05, ((index + 0.5) * duration) / count)
                await settle(video, 'seeked')
                if (stopped) return
                const source = cover(video, tile, canvas.height)
                context.drawImage(
                    video,
                    source.x,
                    source.y,
                    source.width,
                    source.height,
                    Math.round(index * tile),
                    0,
                    Math.ceil(tile),
                    canvas.height
                )
            }
        }

        draw().catch(noop)
        return () => {
            stopped = true
            video.removeAttribute('src')
            video.load()
        }
    }, [canvasRef, url, duration, width])
}
