import type { ComponentType } from 'react'

import { TipWarmth } from './components/tip-warmth'
import type { ToolSlug } from './constants/tools'
import CoordinateMarkerTool from './coordinate-marker'
import DiffCheckerTool from './diff-checker'
import FindReplaceTool from './find-replace'
import GifToVideo from './gif-to-video'
import HeicConverter from './heic-converter'
import HemelsbreedTool from './hemelsbreed'
import JsonTool from './json-tool'
import LinkExtractorTool from './link-extractor'
import MyLocationTool from './my-location'
import RemoveDuplicateLinesTool from './remove-duplicate-lines'
import SendableVideo from './sendable-video'
import SortLinesTool from './sort-lines'
import SvgConverter from './svg-converter'
import { ToolToaster } from './ui/toast'
import VideoToGif from './video-to-gif'

import './components/tool-panel.css'

const TOOLS: Record<ToolSlug, ComponentType> = {
    'find-replace': FindReplaceTool,
    'diff-checker': DiffCheckerTool,
    'remove-duplicate-lines': RemoveDuplicateLinesTool,
    'sort-lines': SortLinesTool,
    'json-tool': JsonTool,
    'svg-converter': SvgConverter,
    'link-extractor': LinkExtractorTool,
    'coordinate-marker': CoordinateMarkerTool,
    'my-location': MyLocationTool,
    hemelsbreed: HemelsbreedTool,
    'heic-converter': HeicConverter,
    'sendable-video': SendableVideo,
    'gif-to-video': GifToVideo,
    'video-to-gif': VideoToGif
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
