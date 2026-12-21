'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { FFmpeg } from '@ffmpeg/ffmpeg'

import { noop } from '@/core/utils/noop'

import type { MediaOutput, MediaStatus } from '../types/media'
import {
    cancelFFmpeg,
    loadFFmpeg,
    mountInput,
    onFFmpegProgress,
    releaseInput
} from '../utils/ffmpeg'
import { matchesAccept } from '../utils/media-accept'
import { useMediaSession, type RestoredMediaSession } from './use-media-session'

export type MediaJobConfig = {
    toolKey: string
    inputDir: string
    accept: string
    maxInputMb: number
    noun: string
    idleMessage: string
    loadedMessage: string
    rejectMessage: string
    failureLabel: string
    memoryHint: string
}

type JobContext = {
    ffmpeg: FFmpeg
    input: string
}

const CANCELLED_STATUS: MediaStatus = { message: 'Cancelled.', mode: 'idle' }

function errorStatus(error: unknown, fallback: string, config: MediaJobConfig): MediaStatus {
    const message = error instanceof Error ? error.message : fallback
    if (message.toLowerCase().includes('memory')) {
        return {
            message: `${config.failureLabel}: the browser ran out of memory. ${config.memoryHint}`,
            mode: 'error'
        }
    }
    return { message: `${config.failureLabel}: ${message}`, mode: 'error' }
}

/**
 * @name useMediaJob
 * @description Shared state for the ffmpeg media tools: the selected file and its object URL, session restore, the output, status, progress and busy flag. `runJob` loads ffmpeg, mounts the input, reports progress for that job only and always releases the input. `cancel` terminates a running job, and unmounting while busy cancels it too.
 * @example
 * const media = useMediaJob(MEDIA_CONFIG)
 * await media.runJob('Conversion failed.', async ({ ffmpeg, input }) => {
 *     await execWithLogs(ffmpeg, ['-i', input, OUTPUT_NAME])
 *     media.publishOutput(await readOutputBlob(ffmpeg, OUTPUT_NAME, 'image/gif'), name, 'image/gif')
 * })
 */
export function useMediaJob(
    config: MediaJobConfig,
    onRestore?: (session: RestoredMediaSession) => void
) {
    const [file, setFile] = useState<File | null>(null)
    const [fileUrl, setFileUrl] = useState<string | null>(null)
    const [output, setOutput] = useState<MediaOutput | null>(null)
    const [status, setStatus] = useState<MediaStatus>({
        message: config.idleMessage,
        mode: 'idle'
    })
    const [progress, setProgress] = useState(0)
    const [busy, setBusy] = useState(false)

    const busyRef = useRef(false)
    const cancelledRef = useRef(false)
    const restoredRef = useRef(false)
    const urlsRef = useRef<string[]>([])

    const { persistFile, persistTrim, persistOutput } = useMediaSession(
        config.toolKey,
        (session) => {
            if (restoredRef.current) return
            restoredRef.current = true
            setFile(session.file)
            setFileUrl(URL.createObjectURL(session.file))
            if (session.output) {
                setOutput({
                    url: URL.createObjectURL(session.output.blob),
                    name: session.output.name,
                    size: session.output.blob.size,
                    mime: session.output.mime
                })
            }
            onRestore?.(session)
            setStatus({
                message: 'Restored your previous session from this browser.',
                mode: 'idle'
            })
        }
    )

    useEffect(() => {
        urlsRef.current = [fileUrl, output?.url].filter((url): url is string => !!url)
    }, [fileUrl, output])

    useEffect(
        () => () => {
            for (const url of urlsRef.current) URL.revokeObjectURL(url)
            if (busyRef.current) {
                cancelledRef.current = true
                cancelFFmpeg()
            }
        },
        []
    )

    const clearOutput = useCallback(() => {
        persistOutput(null)
        setOutput((previous) => {
            if (previous) URL.revokeObjectURL(previous.url)
            return null
        })
    }, [persistOutput])

    const selectFile = useCallback(
        (next: File | null): boolean => {
            if (busyRef.current) return false

            if (next && !matchesAccept(next, config.accept)) {
                setStatus({ message: config.rejectMessage, mode: 'error' })
                return false
            }

            const sizeMb = next ? next.size / (1024 * 1024) : 0
            if (sizeMb > config.maxInputMb) {
                setStatus({
                    message: `File is ${sizeMb.toFixed(1)} MB. Keep it under ${config.maxInputMb} MB for browser conversion.`,
                    mode: 'error'
                })
                return false
            }

            restoredRef.current = true
            clearOutput()
            setFileUrl((previous) => {
                if (previous) URL.revokeObjectURL(previous)
                return next ? URL.createObjectURL(next) : null
            })
            setProgress(0)
            persistFile(next)
            setFile(next)
            setStatus(
                next
                    ? { message: config.loadedMessage, mode: 'idle' }
                    : { message: config.idleMessage, mode: 'idle' }
            )
            return true
        },
        [clearOutput, config, persistFile]
    )

    const publishOutput = useCallback(
        (blob: Blob, name: string, mime: string) => {
            persistOutput({ blob, name, mime })
            setOutput({ url: URL.createObjectURL(blob), name, size: blob.size, mime })
            setProgress(100)
        },
        [persistOutput]
    )

    const runJob = useCallback(
        async (fallbackError: string, work: (context: JobContext) => Promise<void>) => {
            if (!file || busyRef.current) return

            busyRef.current = true
            cancelledRef.current = false
            setBusy(true)
            setProgress(0)

            let ffmpeg: FFmpeg | null = null
            let stopProgress: () => void = noop

            try {
                setStatus({
                    message: 'Loading the FFmpeg engine in your browser…',
                    mode: 'processing'
                })
                ffmpeg = await loadFFmpeg()
                setStatus({
                    message: `Loading the ${config.noun} into FFmpeg…`,
                    mode: 'processing'
                })
                const input = await mountInput(ffmpeg, config.inputDir, file)
                stopProgress = onFFmpegProgress(ffmpeg, setProgress)
                await work({ ffmpeg, input })
            } catch (error) {
                setStatus(
                    cancelledRef.current
                        ? CANCELLED_STATUS
                        : errorStatus(error, fallbackError, config)
                )
            } finally {
                stopProgress()
                if (ffmpeg && !cancelledRef.current) await releaseInput(ffmpeg, config.inputDir)
                busyRef.current = false
                setBusy(false)
            }
        },
        [config, file]
    )

    const cancel = useCallback(() => {
        if (!busyRef.current) return
        cancelledRef.current = true
        cancelFFmpeg()
    }, [])

    return {
        file,
        fileUrl,
        output,
        status,
        progress,
        busy,
        setStatus,
        persistTrim,
        clearOutput,
        selectFile,
        publishOutput,
        runJob,
        cancel
    }
}
