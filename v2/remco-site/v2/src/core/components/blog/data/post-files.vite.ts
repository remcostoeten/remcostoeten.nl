/// <reference types="vite/types/importMeta.d.ts" />
import type { PostFile } from './post-files'

const POSTS_DIR = '/content/blog/'

const sources = import.meta.glob<string>('/content/blog/**/*.{md,mdx}', {
    query: '?raw',
    import: 'default',
    eager: true
})

/**
 * @name readPostFiles
 * @description Returns every post file under content/blog as bundled at build time, because a Worker has no disk to read them from.
 * @example const files = readPostFiles();
 */
export function readPostFiles(): PostFile[] {
    return Object.entries(sources).map(([path, raw]) => ({
        file: path.slice(POSTS_DIR.length),
        raw
    }))
}
