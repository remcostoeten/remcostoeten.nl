import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

export type PostFile = {
    file: string
    raw: string
}

const POSTS_DIR = path.join(process.cwd(), 'content', 'blog')

function listFiles(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return listFiles(full)
        return /\.mdx?$/.test(entry.name) ? [full] : []
    })
}

/**
 * @name readPostFiles
 * @description Reads every post file under content/blog from disk. The Worker build swaps this module for post-files.vite.ts, which bundles the files instead.
 * @example const files = readPostFiles();
 */
export function readPostFiles(): PostFile[] {
    let files: string[]
    try {
        files = listFiles(POSTS_DIR)
    } catch {
        return []
    }
    return files.map((full) => ({
        file: path.relative(POSTS_DIR, full).split(path.sep).join('/'),
        raw: readFileSync(full, 'utf8')
    }))
}
