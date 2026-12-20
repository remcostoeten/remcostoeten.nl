'use client'

import { useEffect } from 'react'

const speed = 900
const fastFactor = 2
const easeMs = 70
const restSpeed = 12

function isEditable(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

function directionOf(event: KeyboardEvent) {
    if (event.code === 'KeyJ') return 1
    if (event.code === 'KeyK') return -1
    return 0
}

export function VimScroll() {
    useEffect(() => {
        let direction = 0
        let fast = false
        let velocity = 0
        let position = 0
        let frame = 0
        let last = 0

        function step(now: number) {
            const elapsed = Math.min(Math.max(now - last, 0), 50)
            last = now
            const target = direction * speed * (fast ? fastFactor : 1)
            const decay = Math.exp(-elapsed / easeMs)
            const distance = target * elapsed + (velocity - target) * easeMs * (1 - decay)
            velocity = target + (velocity - target) * decay

            if (Math.abs(window.scrollY - position) > 2) position = window.scrollY
            const limit = document.documentElement.scrollHeight - window.innerHeight
            position = Math.min(Math.max(position + distance / 1000, 0), limit)
            window.scrollTo({ top: position, behavior: 'instant' })

            if (!direction && Math.abs(velocity) < restSpeed) halt()
            else frame = requestAnimationFrame(step)
        }

        function halt() {
            cancelAnimationFrame(frame)
            direction = 0
            velocity = 0
            frame = 0
        }

        function release() {
            direction = 0
        }

        function onKeyDown(event: KeyboardEvent) {
            fast = event.shiftKey
            const next = directionOf(event)
            if (!next || event.ctrlKey || event.metaKey || event.altKey) return
            if (isEditable(event.target)) return
            event.preventDefault()
            direction = next
            if (frame) return
            position = window.scrollY
            last = performance.now()
            frame = requestAnimationFrame(step)
        }

        function onKeyUp(event: KeyboardEvent) {
            fast = event.shiftKey
            if (directionOf(event) === direction) release()
        }

        addEventListener('keydown', onKeyDown)
        addEventListener('keyup', onKeyUp)
        addEventListener('blur', release)

        return () => {
            halt()
            removeEventListener('keydown', onKeyDown)
            removeEventListener('keyup', onKeyUp)
            removeEventListener('blur', release)
        }
    }, [])

    return null
}
