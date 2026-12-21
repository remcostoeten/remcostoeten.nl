'use client'

import { useCallback, useEffect, useRef } from 'react'

import { useLocalStorage } from '../../hooks/use-local-storage'
import { useMediaJob } from '../../hooks/use-media-job'
import { useTrimState } from '../../hooks/use-trim-state'
import type { TrimRange } from '../../types/media'
import { deleteQuiet, execWithLogs, probeLogs, readOutputBlob } from '../../utils/ffmpeg'
import { stem } from '../../utils/format'
import {
    DEFAULT_OPTIONS,
    GIF_PRESETS,
    MEDIA_CONFIG,
    OUTPUT_GIF,
    OUTPUT_MP4,
    STORAGE_KEY
} from '../constants'
import type { GifFps, PersistedOptions } from '../types'
import { encodeArgs, gifArgs, isRemuxCompatible, remuxArgs } from '../utils/ffmpeg'

function isValidOptions(options: PersistedOptions): boolean {
    return options.gifFps in GIF_PRESETS
}

export function useSendableVideoStore() {
    const trimState = useTrimState()
    const { trim, hasTrim, clear: clearTrim } = trimState
    const [options, setOptions] = useLocalStorage<PersistedOptions>(
        STORAGE_KEY,
        DEFAULT_OPTIONS,
        isValidOptions
    )

    const pendingTrimRef = useRef<TrimRange | null>(null)

    const media = useMediaJob(MEDIA_CONFIG, (session) => {
        pendingTrimRef.current = session.trim
    })
    const { file, busy, persistTrim, clearOutput, publishOutput, runJob, setStatus } = media

    const selectFile = useCallback(
        (next: File | null) => {
            if (!media.selectFile(next)) return
            pendingTrimRef.current = null
            clearTrim()
        },
        [clearTrim, media.selectFile]
    )

    const handleMetadata = useCallback(
        (nextDuration: number) => {
            trimState.handleMetadata(nextDuration, pendingTrimRef.current ?? undefined)
            pendingTrimRef.current = null
        },
        [trimState.handleMetadata]
    )

    useEffect(() => {
        if (!file || trimState.duration <= 0) return
        const timeout = setTimeout(() => {
            persistTrim(hasTrim ? trim : null)
        }, 300)
        return () => clearTimeout(timeout)
    }, [file, trimState.duration, hasTrim, trim, persistTrim])

    const setMuteAudio = useCallback(
        (muteAudio: boolean) => {
            setOptions((previous) => ({ ...previous, muteAudio }))
        },
        [setOptions]
    )

    const setGifFps = useCallback(
        (gifFps: GifFps) => {
            setOptions((previous) => ({ ...previous, gifFps }))
        },
        [setOptions]
    )

    const exportMp4 = useCallback(async () => {
        if (!file || busy) return
        clearOutput()

        await runJob('MP4 export failed.', async ({ ffmpeg, input }) => {
            await deleteQuiet(ffmpeg, OUTPUT_MP4)
            const range = hasTrim ? trim : null
            setStatus({
                message: 'Converting to a sendable MP4…',
                mode: 'processing'
            })

            try {
                let blob: Blob | null = null
                if (!options.muteAudio && isRemuxCompatible(await probeLogs(ffmpeg, input))) {
                    try {
                        await execWithLogs(ffmpeg, remuxArgs(input, range))
                        blob = await readOutputBlob(ffmpeg, OUTPUT_MP4, 'video/mp4')
                    } catch {
                        blob = null
                    }
                }

                if (!blob) {
                    await deleteQuiet(ffmpeg, OUTPUT_MP4)
                    setStatus({
                        message: 'Re-encoding for compatibility…',
                        mode: 'processing'
                    })
                    await execWithLogs(ffmpeg, encodeArgs(input, range, options.muteAudio))
                    blob = await readOutputBlob(ffmpeg, OUTPUT_MP4, 'video/mp4')
                }

                publishOutput(blob, `${stem(file.name)}_sendable.mp4`, 'video/mp4')
                setStatus({
                    message: 'Done, your MP4 is ready to download.',
                    mode: 'success'
                })
            } finally {
                await deleteQuiet(ffmpeg, OUTPUT_MP4)
            }
        })
    }, [
        busy,
        clearOutput,
        file,
        hasTrim,
        options.muteAudio,
        publishOutput,
        runJob,
        setStatus,
        trim
    ])

    const exportGif = useCallback(async () => {
        if (!file || busy) return
        clearOutput()

        await runJob('GIF export failed.', async ({ ffmpeg, input }) => {
            await deleteQuiet(ffmpeg, OUTPUT_GIF)
            const preset = GIF_PRESETS[options.gifFps]
            setStatus({
                message: `Encoding an optimized GIF (${preset.fps} fps)…`,
                mode: 'processing'
            })
            try {
                await execWithLogs(ffmpeg, gifArgs(input, hasTrim ? trim : null, preset))
                const blob = await readOutputBlob(ffmpeg, OUTPUT_GIF, 'image/gif')
                publishOutput(blob, `${stem(file.name)}_${preset.fps}fps.gif`, 'image/gif')
                setStatus({
                    message: 'Done, your GIF is ready to download.',
                    mode: 'success'
                })
            } finally {
                await deleteQuiet(ffmpeg, OUTPUT_GIF)
            }
        })
    }, [busy, clearOutput, file, hasTrim, options.gifFps, publishOutput, runJob, setStatus, trim])

    return {
        file,
        fileUrl: media.fileUrl,
        duration: trimState.duration,
        trim,
        hasTrim,
        canUndoTrim: trimState.canUndoTrim,
        options,
        status: media.status,
        progress: media.progress,
        busy,
        output: media.output,
        selectFile,
        handleMetadata,
        updateTrim: trimState.updateTrim,
        commitTrim: trimState.commitTrim,
        undoTrim: trimState.undoTrim,
        resetTrim: trimState.resetTrim,
        setMuteAudio,
        setGifFps,
        exportMp4,
        exportGif,
        cancel: media.cancel
    }
}

export type SendableVideoStore = ReturnType<typeof useSendableVideoStore>
