'use client'

import { useEffect, useRef, useState } from 'react'

import { Check, Download, ImageIcon, Loader2, Trash2, Wand2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { cn } from '@/core/utils/cn'

import { MediaDropzone } from '../components/media-dropzone'
import { Segmented } from '../link-extractor/components/segmented'
import { bytesToHuman } from '../utils/format'
import { ACCEPTED_INPUT, DEFAULT_QUALITY, FORMAT_OPTIONS, MAX_FILES } from './constants'
import type { ConvertedImage, ImageFormat } from './types'
import { outputMime, outputName, validateHeicFile } from './utils'

type Status = {
    mode: 'idle' | 'processing' | 'success' | 'error'
    message: string
}

const IDLE_STATUS: Status = {
    mode: 'idle',
    message: 'Choose HEIC photos to get started.'
}

function download(result: ConvertedImage) {
    const anchor = document.createElement('a')
    anchor.href = result.url
    anchor.download = result.name
    document.body.append(anchor)
    anchor.click()
    anchor.remove()
}

export default function HeicConverter() {
    const [files, setFiles] = useState<File[]>([])
    const [format, setFormat] = useState<ImageFormat>('jpeg')
    const [quality, setQuality] = useState(DEFAULT_QUALITY)
    const [results, setResults] = useState<ConvertedImage[]>([])
    const [status, setStatus] = useState<Status>(IDLE_STATUS)
    const [busy, setBusy] = useState(false)
    const [completed, setCompleted] = useState(0)
    const resultsRef = useRef<ConvertedImage[]>([])

    useEffect(() => {
        resultsRef.current = results
    }, [results])

    useEffect(
        () => () => {
            for (const result of resultsRef.current) {
                URL.revokeObjectURL(result.url)
            }
        },
        []
    )

    function clearResults() {
        for (const result of resultsRef.current) URL.revokeObjectURL(result.url)
        resultsRef.current = []
        setResults([])
        setCompleted(0)
    }

    function selectFiles(selected: FileList | File[]) {
        if (busy) return
        const incoming = Array.from(selected).slice(0, MAX_FILES)
        const invalid = incoming
            .map(validateHeicFile)
            .find((message): message is string => message !== null)

        clearResults()
        if (invalid) {
            setFiles([])
            setStatus({ mode: 'error', message: invalid })
            return
        }
        if (incoming.length === 0) {
            setFiles([])
            setStatus(IDLE_STATUS)
            return
        }

        setFiles(incoming)
        setStatus({
            mode: 'idle',
            message:
                incoming.length === 1
                    ? 'Photo ready to convert.'
                    : `${incoming.length} photos ready to convert.`
        })
    }

    function changeFormat(next: ImageFormat) {
        if (busy || next === format) return
        clearResults()
        setFormat(next)
        if (files.length > 0) {
            setStatus({
                mode: 'idle',
                message: `Ready to convert to ${next === 'jpeg' ? 'JPG' : 'PNG'}.`
            })
        }
    }

    async function convert() {
        if (busy || files.length === 0) return
        setBusy(true)
        clearResults()
        setStatus({ mode: 'processing', message: 'Loading the HEIC decoder…' })

        try {
            const { default: heic2any } = await import('heic2any')
            const convertedResults: ConvertedImage[] = []

            const sourceKeyMap = new Map<string, number>()
            for (const file of files) {
                const key = `${file.name}-${file.lastModified}`
                sourceKeyMap.set(key, (sourceKeyMap.get(key) || 0) + 1)
            }

            const sourceKeyOccurrences = new Map<string, number>()

            for (const [fileIndex, file] of files.entries()) {
                setStatus({
                    mode: 'processing',
                    message: `Converting ${file.name} (${fileIndex + 1} of ${files.length})…`
                })
                const converted = await heic2any({
                    blob: file,
                    toType: outputMime(format),
                    quality: format === 'jpeg' ? quality : undefined
                })
                const blobs = Array.isArray(converted) ? converted : [converted]

                const sourceKey = `${file.name}-${file.lastModified}`
                const isColliding = sourceKeyMap.get(sourceKey)! > 1
                const batchDiscriminator = sourceKeyOccurrences.get(sourceKey) || 0
                sourceKeyOccurrences.set(sourceKey, batchDiscriminator + 1)

                for (const [imageIndex, blob] of blobs.entries()) {
                    const hasMultipleImages = blobs.length > 1
                    convertedResults.push({
                        id: `${sourceKey}-${batchDiscriminator}-${imageIndex}`,
                        name: outputName(
                            file.name,
                            format,
                            hasMultipleImages ? imageIndex : undefined,
                            isColliding ? batchDiscriminator : undefined
                        ),
                        url: URL.createObjectURL(blob),
                        size: blob.size,
                        sourceName: file.name
                    })
                    resultsRef.current = convertedResults
                }
                setCompleted(fileIndex + 1)
            }

            resultsRef.current = convertedResults
            setResults(convertedResults)
            setStatus({
                mode: 'success',
                message:
                    convertedResults.length === 1
                        ? 'Done, your image is ready to download.'
                        : `Done, ${convertedResults.length} images are ready to download.`
            })
        } catch (error) {
            for (const result of resultsRef.current) URL.revokeObjectURL(result.url)
            resultsRef.current = []
            setResults([])
            setStatus({
                mode: 'error',
                message:
                    error instanceof Error && error.message.toLowerCase().includes('memory')
                        ? 'The browser ran out of memory. Try fewer or smaller photos.'
                        : 'This file could not be decoded. Check that it is a valid HEIC or HEIF photo.'
            })
        } finally {
            setBusy(false)
        }
    }

    const progress = files.length > 0 ? (completed / files.length) * 100 : 0

    return (
        <div className='flex flex-col gap-3'>
            <MediaDropzone
                selection={
                    files.length > 0
                        ? {
                              name: `${files.length} ${files.length === 1 ? 'photo' : 'photos'} selected`,
                              detail: bytesToHuman(
                                  files.reduce((total, file) => total + file.size, 0)
                              )
                          }
                        : null
                }
                disabled={busy}
                accept={ACCEPTED_INPUT}
                multiple
                emptyTitle='Drop HEIC photos'
                emptyHint={`Up to ${MAX_FILES} photos from an iPhone or iPad. They are converted on your device and never uploaded.`}
                chooseLabel='Choose photos'
                inputLabel='Select HEIC photos'
                onSelect={selectFiles}
            />

            <section aria-label='Conversion settings' className='tool-panel p-[4px]'>
                <div className='flex flex-wrap items-center gap-x-5 gap-y-3 p-3'>
                    <div className='flex items-center gap-2'>
                        <span className='text-xs text-muted-foreground'>Format</span>
                        <Segmented
                            label='Output format'
                            value={format}
                            options={FORMAT_OPTIONS}
                            onChange={changeFormat}
                        />
                    </div>
                    {format === 'jpeg' ? (
                        <div className='flex min-w-52 grow items-center gap-2 text-xs text-muted-foreground @xl:max-w-xs'>
                            <label htmlFor='quality-slider'>Quality</label>
                            <input
                                id='quality-slider'
                                type='range'
                                min={0.5}
                                max={1}
                                step={0.05}
                                value={quality}
                                disabled={busy}
                                onChange={(event) => {
                                    clearResults()
                                    setQuality(Number(event.target.value))
                                    setStatus({
                                        mode: 'idle',
                                        message: 'Quality changed. Ready to convert again.'
                                    })
                                }}
                                className='h-1 grow accent-foreground'
                            />
                            <output className='w-8 text-right text-foreground'>
                                {Math.round(quality * 100)}%
                            </output>
                        </div>
                    ) : (
                        <p className='text-xs text-muted-foreground'>
                            PNG is lossless and usually much larger than JPG.
                        </p>
                    )}
                </div>

                {files.length > 0 ? (
                    <div className='flex flex-wrap items-center gap-2 border-t border-(--color-border-subtle) px-3 py-2'>
                        <Button
                            size='sm'
                            className='h-8 gap-1.5 text-xs'
                            disabled={busy}
                            onClick={() => void convert()}
                        >
                            {busy ? (
                                <Loader2 aria-hidden className='size-3.5 animate-spin' />
                            ) : (
                                <Wand2 aria-hidden className='size-3.5' />
                            )}
                            Convert {files.length === 1 ? 'photo' : `${files.length} photos`}
                        </Button>
                        {results.length > 1 ? (
                            <Button
                                size='sm'
                                variant='outline'
                                className='h-8 gap-1.5 text-xs'
                                onClick={() => results.forEach(download)}
                            >
                                <Download aria-hidden className='size-3.5' />
                                Download all
                            </Button>
                        ) : null}
                        <Button
                            size='sm'
                            variant='ghost'
                            className='ml-auto h-8 gap-1.5 text-xs text-muted-foreground'
                            disabled={busy}
                            onClick={() => selectFiles([])}
                        >
                            <Trash2 aria-hidden className='size-3.5' />
                            Clear
                        </Button>
                    </div>
                ) : null}
            </section>

            {busy ? (
                <div
                    role='progressbar'
                    aria-label='Conversion progress'
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress)}
                    className='h-1 overflow-hidden bg-muted/60'
                >
                    <div
                        className='h-full origin-left bg-foreground transition-transform duration-300'
                        style={{ transform: `scaleX(${progress / 100})` }}
                    />
                </div>
            ) : null}

            <p
                aria-live='polite'
                role={status.mode === 'error' ? 'alert' : undefined}
                className={cn(
                    'flex items-center gap-1.5 text-xs',
                    status.mode === 'error'
                        ? 'text-red-400'
                        : status.mode === 'success'
                          ? 'text-foreground'
                          : 'text-muted-foreground'
                )}
            >
                {status.mode === 'success' ? <Check aria-hidden className='size-3.5' /> : null}
                {status.message}
            </p>

            {results.length > 0 ? (
                <div className='grid gap-3 @xl:grid-cols-2 @5xl:grid-cols-3'>
                    {results.map((result) => (
                        <figure
                            key={result.id}
                            className='group overflow-hidden border border-(--color-border-subtle) bg-(--color-card-bg)'
                        >
                            <div className='grid aspect-[4/3] place-items-center overflow-hidden bg-muted/30'>
                                <img
                                    src={result.url}
                                    alt={`Converted preview of ${result.sourceName}`}
                                    className='h-full w-full object-contain'
                                />
                            </div>
                            <figcaption className='flex items-center gap-2 border-t border-(--color-border-subtle) p-2'>
                                <ImageIcon
                                    aria-hidden
                                    className='size-4 shrink-0 text-muted-foreground'
                                />
                                <div className='min-w-0 grow'>
                                    <p className='truncate text-xs text-foreground'>
                                        {result.name}
                                    </p>
                                    <p className='text-[11px] text-muted-foreground'>
                                        {bytesToHuman(result.size)}
                                    </p>
                                </div>
                                <Button
                                    size='icon'
                                    variant='ghost'
                                    className='size-8 shrink-0'
                                    aria-label={`Download ${result.name}`}
                                    onClick={() => download(result)}
                                >
                                    <Download aria-hidden className='size-4' />
                                </Button>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            ) : null}

            <p className='text-[11px] text-muted-foreground'>
                Converted images do not retain EXIF metadata such as camera details or location.
            </p>
        </div>
    )
}
