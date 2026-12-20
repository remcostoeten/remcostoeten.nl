import type { ToolSlug } from './tools'

export const RELATED_TOOLS: Record<ToolSlug, readonly ToolSlug[]> = {
    'find-replace': ['diff-checker', 'remove-duplicate-lines', 'sort-lines'],
    'diff-checker': ['find-replace', 'json-tool', 'remove-duplicate-lines'],
    'remove-duplicate-lines': ['sort-lines', 'find-replace', 'diff-checker'],
    'sort-lines': ['remove-duplicate-lines', 'find-replace', 'diff-checker'],
    'json-tool': ['diff-checker', 'find-replace', 'link-extractor'],
    'svg-converter': ['json-tool', 'find-replace', 'heic-converter'],
    'link-extractor': ['find-replace', 'remove-duplicate-lines', 'json-tool'],
    'coordinate-marker': ['hemelsbreed', 'my-location'],
    'my-location': ['coordinate-marker', 'hemelsbreed'],
    hemelsbreed: ['coordinate-marker', 'my-location'],
    'heic-converter': ['gif-to-video', 'video-to-gif', 'sendable-video'],
    'sendable-video': ['video-to-gif', 'gif-to-video', 'heic-converter'],
    'gif-to-video': ['video-to-gif', 'sendable-video', 'heic-converter'],
    'video-to-gif': ['gif-to-video', 'sendable-video', 'heic-converter']
}
