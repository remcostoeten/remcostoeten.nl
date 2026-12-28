'use client'

import { Download, Eye, Loader2, Wand2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'

import { MediaJobStatus } from '../../components/media-job-status'
import { PausableGif } from '../../components/pausable-gif'
import { bytesToHuman } from '../../utils/format'
import type { VideoToGifStore } from '../hooks/use-video-to-gif-store'

type Props = {
    store: VideoToGifStore
}

export function ConvertPanel({ store }: Props) {
    const { busy, estimatedSize, output, preview, progress, status } = store
    const canRun = store.file !== null && !busy

    return (
        <section aria-label='Preview and convert' className='tool-panel flex flex-col gap-3 p-3'>
            <div className='flex flex-wrap items-center gap-2'>
                <Button
                    size='sm'
                    variant='secondary'
                    className='h-8 gap-1.5 text-xs'
                    aria-disabled={!canRun}
                    onClick={() => void store.generatePreview()}
                >
                    {busy ? (
                        <Loader2 aria-hidden className='size-3.5 animate-spin' />
                    ) : (
                        <Eye aria-hidden className='size-3.5' />
                    )}
                    Preview first seconds
                </Button>
                <Button
                    size='sm'
                    className='h-8 gap-1.5 text-xs'
                    aria-disabled={!canRun}
                    onClick={() => void store.convert()}
                >
                    <Wand2 aria-hidden className='size-3.5' />
                    Convert to GIF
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

            {preview && !output ? (
                <figure className='flex flex-col gap-1'>
                    <PausableGif
                        src={preview.url}
                        alt={`GIF preview of the first ${preview.seconds.toFixed(1)} seconds`}
                        className='max-h-72 w-fit max-w-full border border-(--color-border-subtle)'
                    />
                    <figcaption className='text-xs text-muted-foreground'>
                        {preview.seconds.toFixed(1)}s sample: {bytesToHuman(preview.size)}
                        {estimatedSize !== null
                            ? `, full clip ≈ ${bytesToHuman(estimatedSize)}`
                            : ''}
                    </figcaption>
                </figure>
            ) : null}

            {output ? (
                <figure className='flex flex-col gap-1'>
                    <PausableGif
                        src={output.url}
                        alt='Converted GIF result'
                        className='max-h-96 w-fit max-w-full border border-(--color-border-subtle)'
                    />
                    <figcaption className='text-xs text-muted-foreground'>
                        {output.name}, {bytesToHuman(output.size)}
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
