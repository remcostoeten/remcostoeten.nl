'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useLocalStorage } from '../../hooks/use-local-storage'
import { useMediaJob } from '../../hooks/use-media-job'
import { useTrimState } from '../../hooks/use-trim-state'
import type { TrimRange } from '../../types/media'
import { deleteQuiet, execWithLogs, readOutputBlob } from '../../utils/ffmpeg'
import { stem } from '../../utils/format'
import {
    DEFAULT_OPTIONS,
    FPS_OPTIONS,
    MEDIA_CONFIG,
    OUTPUT_NAME,
    PREVIEW_NAME,
    PREVIEW_SECONDS,
    QUALITY_OPTIONS,
    STORAGE_KEY,
    WIDTH_OPTIONS
} from '../constants'
import type { GifFps, GifPreview, GifQuality, GifWidth, PersistedOptions } from '../types'
import { convertArgs, previewArgs } from '../utils/args'

function isValidOptions(options: PersistedOptions): boolean {
    return (
        FPS_OPTIONS.some((option) => option.value === options.fps) &&
        WIDTH_OPTIONS.some((option) => option.value === options.width) &&
        QUALITY_OPTIONS.some((option) => option.value === options.quality)
    )
}

export function useVideoToGifStore() {
    const trimState = useTrimState()
    const { trim, duration, hasTrim, clear: clearTrim } = trimState
    const [options, setOptions] = useLocalStorage<PersistedOptions>(
        STORAGE_KEY,
        DEFAULT_OPTIONS,
        isValidOptions
    )
    const [preview, setPreview] = useState<GifPreview | null>(null)

    const pendingTrimRef = useRef<TrimRange | null>(null)
    const previewUrlRef = useRef<string | null>(null)

    const media = useMediaJob(MEDIA_CONFIG, (session) => {
        pendingTrimRef.current = session.trim
    })
    const { file, busy, persistTrim, clearOutput, publishOutput, runJob, setStatus } = media

    useEffect(() => {
        previewUrlRef.current = preview?.url ?? null
    }, [preview])

    useEffect(
        () => () => {
            if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
        },
        []
    )

    const clearPreview = useCallback(() => {
        setPreview((previous) => {
            if (previous) URL.revokeObjectURL(previous.url)
            return null
        })
    }, [])

    const selectFile = useCallback(
        (next: File | null) => {
            if (!media.selectFile(next)) return
            pendingTrimRef.current = null
            clearPreview()
            clearTrim()
        },
        [clearPreview, clearTrim, media.selectFile]
    )

    const handleMetadata = useCallback(
        (nextDuration: number) => {
            trimState.handleMetadata(nextDuration, pendingTrimRef.current ?? undefined)
            pendingTrimRef.current = null
        },
        [trimState.handleMetadata]
    )

    useEffect(() => {
        if (!file || duration <= 0) return
        const timeout = setTimeout(() => {
            persistTrim(hasTrim ? trim : null)
        }, 300)
        return () => clearTimeout(timeout)
    }, [file, duration, hasTrim, trim, persistTrim])

    const updateTrim = useCallback(
        (next: TrimRange) => {
            trimState.updateTrim(next)
            clearPreview()
        },
        [clearPreview, trimState]
    )

    const undoTrim = useCallback(() => {
        trimState.undoTrim()
        clearPreview()
    }, [clearPreview, trimState])

    const resetTrim = useCallback(() => {
        trimState.resetTrim()
        clearPreview()
    }, [clearPreview, trimState])

    const changeOptions = useCallback(
        (patch: Partial<PersistedOptions>) => {
            setOptions((previous) => ({ ...previous, ...patch }))
            clearPreview()
        },
        [clearPreview, setOptions]
    )

    const setFps = useCallback((fps: GifFps) => changeOptions({ fps }), [changeOptions])

    const setWidth = useCallback((width: GifWidth) => changeOptions({ width }), [changeOptions])

    const setQuality = useCallback(
        (quality: GifQuality) => changeOptions({ quality }),
        [changeOptions]
    )

    const generatePreview = useCallback(async () => {
        if (!file || busy) return
        clearPreview()

        await runJob('Preview failed.', async ({ ffmpeg, input }) => {
            const range = hasTrim ? trim : null
            const selectedLength = range ? range.end - range.start : duration
            const seconds =
                selectedLength > 0 ? Math.min(PREVIEW_SECONDS, selectedLength) : PREVIEW_SECONDS
            setStatus({
                message: `Rendering a ${seconds.toFixed(1)}s preview…`,
                mode: 'processing'
            })
            await deleteQuiet(ffmpeg, PREVIEW_NAME)
            try {
                await execWithLogs(
                    ffmpeg,
                    previewArgs(options, input, range, seconds, PREVIEW_NAME)
                )
                const blob = await readOutputBlob(ffmpeg, PREVIEW_NAME, 'image/gif')
                setPreview({
                    url: URL.createObjectURL(blob),
                    size: blob.size,
                    seconds
                })
                setStatus({
                    message: 'Preview ready. Tweak the settings or convert the full clip.',
                    mode: 'success'
                })
            } finally {
                await deleteQuiet(ffmpeg, PREVIEW_NAME)
            }
        })
    }, [busy, clearPreview, duration, file, hasTrim, options, runJob, setStatus, trim])

    const convert = useCallback(async () => {
        if (!file || busy) return
        clearOutput()

        await runJob('GIF conversion failed.', async ({ ffmpeg, input }) => {
            setStatus({
                message: `Encoding GIF (${options.fps} fps, ${options.width === 'original' ? 'original width' : `${options.width}px`})…`,
                mode: 'processing'
            })
            await deleteQuiet(ffmpeg, OUTPUT_NAME)
            try {
                await execWithLogs(
                    ffmpeg,
                    convertArgs(options, input, hasTrim ? trim : null, OUTPUT_NAME)
                )
                const blob = await readOutputBlob(ffmpeg, OUTPUT_NAME, 'image/gif')
                publishOutput(blob, `${stem(file.name)}_${options.fps}fps.gif`, 'image/gif')
                setStatus({
                    message: 'Done, your GIF is ready to download.',
                    mode: 'success'
                })
            } finally {
                await deleteQuiet(ffmpeg, OUTPUT_NAME)
            }
        })
    }, [busy, clearOutput, file, hasTrim, options, publishOutput, runJob, setStatus, trim])

    const effectiveDuration = hasTrim ? trim.end - trim.start : duration
    const estimatedSize =
        preview && effectiveDuration > 0 && preview.seconds > 0
            ? preview.size * (effectiveDuration / preview.seconds)
            : null

    return {
        file,
        fileUrl: media.fileUrl,
        duration,
        trim,
        hasTrim,
        canUndoTrim: trimState.canUndoTrim,
        options,
        status: media.status,
        progress: media.progress,
        busy,
        preview,
        output: media.output,
        estimatedSize,
        selectFile,
        handleMetadata,
        updateTrim,
        commitTrim: trimState.commitTrim,
        undoTrim,
        resetTrim,
        setFps,
        setWidth,
        setQuality,
        generatePreview,
        convert,
        cancel: media.cancel
    }
}

export type VideoToGifStore = ReturnType<typeof useVideoToGifStore>
