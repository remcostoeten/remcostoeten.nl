'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'

import { TipWarmth } from './components/tip-warmth'
import type { ToolSlug } from './constants/tools'
import { ToolToaster } from './ui/toast'

import './components/tool-panel.css'

const TOOLS: Record<ToolSlug, ComponentType> = {
    'find-replace': dynamic(() => import('./find-replace')),
    'diff-checker': dynamic(() => import('./diff-checker')),
    'remove-duplicate-lines': dynamic(() => import('./remove-duplicate-lines')),
    'sort-lines': dynamic(() => import('./sort-lines')),
    'json-tool': dynamic(() => import('./json-tool')),
    'svg-converter': dynamic(() => import('./svg-converter')),
    'link-extractor': dynamic(() => import('./link-extractor')),
    'coordinate-marker': dynamic(() => import('./coordinate-marker')),
    'my-location': dynamic(() => import('./my-location')),
    hemelsbreed: dynamic(() => import('./hemelsbreed')),
    'heic-converter': dynamic(() => import('./heic-converter')),
    'sendable-video': dynamic(() => import('./sendable-video')),
    'gif-to-video': dynamic(() => import('./gif-to-video')),
    'video-to-gif': dynamic(() => import('./video-to-gif'))
}

type Props = {
    slug: ToolSlug
}

export function ToolIsland({ slug }: Props) {
    const Tool = TOOLS[slug]
    return (
        <>
            <Tool />
            <ToolToaster />
            <TipWarmth />
        </>
    )
}
