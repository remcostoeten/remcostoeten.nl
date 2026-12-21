import type { FFmpeg } from '@ffmpeg/ffmpeg'

import { noop } from '@/core/utils/noop'

const CORE_BASE_URL = 'https://unpkg.com/@ffmpeg/core@0.12.9/dist/umd'

const SOURCE_STEM = 'source'

let instance: FFmpeg | null = null
let loading: Promise<FFmpeg> | null = null
let generation = 0

async function createInstance(owner: number): Promise<FFmpeg> {
    const [{ FFmpeg: FFmpegClass }, { toBlobURL }] = await Promise.all([
        import('@ffmpeg/ffmpeg'),
        import('@ffmpeg/util')
    ])
    if (owner !== generation) throw new Error('FFmpeg was cancelled while loading')

    const ffmpeg = new FFmpegClass()
    instance = ffmpeg
    await ffmpeg.load({
        coreURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.wasm`, 'application/wasm')
    })
    return ffmpeg
}

/**
 * @name loadFFmpeg
 * @description Loads the single-threaded ffmpeg.wasm core (fetched from a CDN on first use) and memoizes the instance until `cancelFFmpeg` terminates it. The instance is shared by every media tool.
 * @example const ffmpeg = await loadFFmpeg()
 */
export function loadFFmpeg(): Promise<FFmpeg> {
    if (!loading) {
        const owner = generation
        const pending = createInstance(owner)
        loading = pending
        pending.catch(() => {
            if (loading !== pending) return
            loading = null
            instance = null
        })
    }
    return loading
}

/**
 * @name cancelFFmpeg
 * @description Terminates the shared ffmpeg worker, which rejects every running call, and forgets the instance so the next `loadFFmpeg` starts a fresh one.
 * @example cancelFFmpeg()
 */
export function cancelFFmpeg(): void {
    generation += 1
    const current = instance
    instance = null
    loading = null
    current?.terminate()
}

/**
 * @name onFFmpegProgress
 * @description Subscribes one job to ffmpeg progress events as a 0..100 percentage and returns the unsubscribe function, so a finished or abandoned job can never steer another job's progress bar.
 * @example
 * const stop = onFFmpegProgress(ffmpeg, setProgress)
 * try { await execWithLogs(ffmpeg, args) } finally { stop() }
 */
export function onFFmpegProgress(ffmpeg: FFmpeg, handler: (percent: number) => void): () => void {
    const listener = ({ progress }: { progress: number }) => {
        handler(Math.max(0, Math.min(100, progress * 100)))
    }
    ffmpeg.on('progress', listener)
    return () => ffmpeg.off('progress', listener)
}

/**
 * @name execWithLogs
 * @description Runs an ffmpeg command and throws with the last log lines when it exits non-zero, so failures surface a useful message instead of a bare code.
 * @example execWithLogs(ffmpeg, args)
 */
export async function execWithLogs(ffmpeg: FFmpeg, args: string[]): Promise<void> {
    const logs: string[] = []
    const onLog = ({ message }: { message: string }) => {
        logs.push(message)
    }
    ffmpeg.on('log', onLog)

    try {
        const exitCode = await ffmpeg.exec(args)
        if (exitCode !== 0) {
            const tail = logs.slice(-10).join('\n')
            throw new Error(`FFmpeg exited with ${exitCode}:\n${tail}`)
        }
    } finally {
        ffmpeg.off('log', onLog)
    }
}

/**
 * @name probeLogs
 * @description Runs `ffmpeg -i` on a virtual file and returns the stream-info log output. The exec exits non-zero by design (no output file is given), so the exit code is ignored.
 * @example probeLogs(ffmpeg, input)
 */
export async function probeLogs(ffmpeg: FFmpeg, name: string): Promise<string> {
    const logs: string[] = []
    const onLog = ({ message }: { message: string }) => {
        logs.push(message)
    }
    ffmpeg.on('log', onLog)

    try {
        await ffmpeg.exec(['-i', name])
    } catch {
        noop()
    } finally {
        ffmpeg.off('log', onLog)
    }

    return logs.join('\n')
}

function sourceName(file: File): string {
    const extension = /\.[a-z0-9]{1,5}$/i.exec(file.name)?.[0] ?? ''
    return `${SOURCE_STEM}${extension.toLowerCase()}`
}

async function quietly(task: () => Promise<unknown>): Promise<void> {
    try {
        await task()
    } catch {
        noop()
    }
}

/**
 * @name releaseInput
 * @description Unmounts and removes an input directory created by `mountInput`, ignoring anything that is already gone.
 * @example await releaseInput(ffmpeg, '/v2g')
 */
export async function releaseInput(ffmpeg: FFmpeg, dir: string): Promise<void> {
    await quietly(() => ffmpeg.unmount(dir))
    const entries = await ffmpeg.listDir(dir).catch(() => [])
    for (const entry of entries) {
        if (!entry.isDir) await quietly(() => ffmpeg.deleteFile(`${dir}/${entry.name}`))
    }
    await quietly(() => ffmpeg.deleteDir(dir))
}

/**
 * @name mountInput
 * @description Exposes a browser File to ffmpeg under `dir` and returns its path. It mounts the file read-only with WORKERFS, so ffmpeg reads it in slices instead of copying it into wasm memory, and falls back to copying it in when the core has no WORKERFS. Call `releaseInput` when the job ends.
 * @example
 * const input = await mountInput(ffmpeg, '/v2g', file)
 * await execWithLogs(ffmpeg, ['-i', input, 'out.gif'])
 */
export async function mountInput(ffmpeg: FFmpeg, dir: string, file: File): Promise<string> {
    await releaseInput(ffmpeg, dir)
    await ffmpeg.createDir(dir)
    const name = sourceName(file)
    const path = `${dir}/${name}`

    const { FFFSType } = await import('@ffmpeg/ffmpeg')
    const mounted = await ffmpeg
        .mount(FFFSType.WORKERFS, { blobs: [{ name, data: file }] }, dir)
        .catch(() => false)
    if (mounted) return path

    const { fetchFile } = await import('@ffmpeg/util')
    await ffmpeg.writeFile(path, await fetchFile(file))
    return path
}

/**
 * @name deleteQuiet
 * @description Deletes a file from the ffmpeg virtual filesystem, ignoring missing files.
 * @example deleteQuiet(ffmpeg, name)
 */
export async function deleteQuiet(ffmpeg: FFmpeg, name: string): Promise<void> {
    await quietly(() => ffmpeg.deleteFile(name))
}

/**
 * @name readOutputBlob
 * @description Reads an output file as a Blob, throwing when it is missing or empty.
 * @example readOutputBlob(ffmpeg, name, type)
 */
export async function readOutputBlob(ffmpeg: FFmpeg, name: string, type: string): Promise<Blob> {
    const data = await ffmpeg.readFile(name)
    if (typeof data === 'string') {
        throw new Error(`Expected binary data for ${name} but got a string`)
    }
    const bytes = new Uint8Array(data)
    if (bytes.byteLength === 0) {
        throw new Error(`Output file ${name} is empty (0 bytes)`)
    }
    return new Blob([bytes], { type })
}
