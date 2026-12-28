'use client'

import { Download, Loader2, Wand2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

import { MediaJobStatus } from '../../components/media-job-status'
import { SegmentedControl } from '../../components/segmented-control'
import { bytesToHuman } from '../../utils/format'
import { FORMAT_OPTIONS, QUALITY_OPTIONS } from '../constants'
import type { GifToVideoStore } from '../hooks/use-gif-to-video-store'

type Props = {
    store: GifToVideoStore
}

export function ConvertPanel({ store }: Props) {
    const { busy, file, options, output, progress, status } = store
    const still = useReducedMotion()
    const savedPct =
        file && output && file.size > 0 ? Math.round((1 - output.size / file.size) * 100) : null

    return (
        <section aria-label='Convert' className='tool-panel flex flex-col gap-3 p-3'>
            <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
                <div className='flex items-center gap-2'>
                    <span className='text-xs text-muted-foreground'>Format</span>
                    <SegmentedControl
                        label='Output format'
                        value={options.format}
                        segments={FORMAT_OPTIONS}
                        onChange={(value) => store.setFormat(value)}
                    />
                </div>
                <div className='flex items-center gap-2'>
                    <span className='text-xs text-muted-foreground'>Quality</span>
                    <SegmentedControl
                        label='Quality'
                        value={options.quality}
                        segments={QUALITY_OPTIONS}
                        onChange={(value) => store.setQuality(value)}
                    />
                </div>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
                <Button
                    size='sm'
                    className='h-8 gap-1.5 text-xs'
                    aria-disabled={!file || busy}
                    onClick={() => void store.convert()}
                >
                    {busy ? (
                        <Loader2 aria-hidden className='size-3.5 animate-spin' />
                    ) : (
                        <Wand2 aria-hidden className='size-3.5' />
                    )}
                    Convert to {options.format.toUpperCase()}
                </Button>
                {output ? (
                    <Button asChild size='sm' variant='outline' className='h-8 gap-1.5 text-xs'>
                        <a href={output.url} download={output.name}>
                            <Download aria-hidden className='size-3.5' />
                            Download {output.name} ({bytesToHuman(output.size)})
                        </a>
                    </Button>
                ) : null}
            </div>

            {output ? (
                <figure className='flex flex-col gap-1'>
                    <video
                        src={output.url}
                        playsInline
                        controls
                        autoPlay={!still}
                        muted
                        loop
                        className='max-h-72 w-fit max-w-full border border-(--color-border-subtle) bg-black/40'
                    />
                    <figcaption className='text-xs text-muted-foreground'>
                        {file
                            ? `${bytesToHuman(file.size)} GIF → ${bytesToHuman(output.size)} ${options.format.toUpperCase()}`
                            : bytesToHuman(output.size)}
                        {savedPct !== null && savedPct > 0 ? ` (${savedPct}% smaller)` : ''}
                    </figcaption>
                </figure>
            ) : null}

            <MediaJobStatus
                busy={busy}
                progress={progress}
                status={status}
                progressLabel='Conversion progress'
                onCancel={store.cancel}
            />
        </section>
    )
}
