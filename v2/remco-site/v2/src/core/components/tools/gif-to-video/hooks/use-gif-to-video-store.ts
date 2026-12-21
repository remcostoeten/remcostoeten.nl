'use client'

import { useCallback } from 'react'

import { useLocalStorage } from '../../hooks/use-local-storage'
import { useMediaJob } from '../../hooks/use-media-job'
import { deleteQuiet, execWithLogs, readOutputBlob } from '../../utils/ffmpeg'
import { stem } from '../../utils/format'
import {
    DEFAULT_OPTIONS,
    FORMAT_OPTIONS,
    MEDIA_CONFIG,
    OUTPUT_MIMES,
    OUTPUT_NAMES,
    QUALITY_OPTIONS,
    STORAGE_KEY
} from '../constants'
import type { PersistedOptions, VideoFormat, VideoQuality } from '../types'
import { convertArgs } from '../utils/args'

function isValidOptions(options: PersistedOptions): boolean {
    return (
        FORMAT_OPTIONS.some((option) => option.value === options.format) &&
        QUALITY_OPTIONS.some((option) => option.value === options.quality)
    )
}

export function useGifToVideoStore() {
    const [options, setOptions] = useLocalStorage<PersistedOptions>(
        STORAGE_KEY,
        DEFAULT_OPTIONS,
        isValidOptions
    )
    const media = useMediaJob(MEDIA_CONFIG)
    const { file, busy, clearOutput, publishOutput, runJob, setStatus } = media

    const setFormat = useCallback(
        (format: VideoFormat) => {
            setOptions((previous) => ({ ...previous, format }))
        },
        [setOptions]
    )

    const setQuality = useCallback(
        (quality: VideoQuality) => {
            setOptions((previous) => ({ ...previous, quality }))
        },
        [setOptions]
    )

    const convert = useCallback(async () => {
        if (!file || busy) return
        clearOutput()

        const outputName = OUTPUT_NAMES[options.format]
        const mime = OUTPUT_MIMES[options.format]

        await runJob('Video conversion failed.', async ({ ffmpeg, input }) => {
            await deleteQuiet(ffmpeg, outputName)
            setStatus({
                message: `Encoding ${options.format.toUpperCase()} (${options.quality})…`,
                mode: 'processing'
            })
            try {
                await execWithLogs(ffmpeg, convertArgs(options, input))
                const blob = await readOutputBlob(ffmpeg, outputName, mime)
                publishOutput(blob, `${stem(file.name)}.${options.format}`, mime)
                setStatus({
                    message: 'Done, your video is ready to download.',
                    mode: 'success'
                })
            } finally {
                await deleteQuiet(ffmpeg, outputName)
            }
        })
    }, [busy, clearOutput, file, options, publishOutput, runJob, setStatus])

    return {
        file,
        fileUrl: media.fileUrl,
        options,
        status: media.status,
        progress: media.progress,
        busy,
        output: media.output,
        selectFile: media.selectFile,
        setFormat,
        setQuality,
        convert,
        cancel: media.cancel
    }
}

export type GifToVideoStore = ReturnType<typeof useGifToVideoStore>
