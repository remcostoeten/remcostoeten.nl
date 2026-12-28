'use client'

import { Download, Film, Image as ImageIcon, Loader2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'

import { MediaJobStatus } from '../../components/media-job-status'
import { PausableGif } from '../../components/pausable-gif'
import { SegmentedControl } from '../../components/segmented-control'
import { ToggleChip } from '../../components/toggle-chip'
import { bytesToHuman } from '../../utils/format'
import { GIF_FPS_OPTIONS } from '../constants'
import type { SendableVideoStore } from '../hooks/use-sendable-video-store'

type Props = {
    store: SendableVideoStore
}

export function ExportPanel({ store }: Props) {
    const { busy, options, output, progress, status } = store
    const canExport = store.file !== null && !busy

    return (
        <section aria-label='Export' className='tool-panel flex flex-col gap-3 p-3'>
            <div className='flex flex-wrap items-center gap-2'>
                <ToggleChip
                    pressed={options.muteAudio}
                    label='Mute audio'
                    hint='Strip the audio track from the MP4 export'
                    onToggle={() => store.setMuteAudio(!options.muteAudio)}
                />
                <SegmentedControl
                    label='GIF framerate'
                    value={options.gifFps}
                    segments={GIF_FPS_OPTIONS}
                    onChange={(value) => store.setGifFps(value)}
                />
            </div>

            <div className='flex flex-wrap items-center gap-2'>
                <Button
                    size='sm'
                    className='h-8 gap-1.5 text-xs'
                    aria-disabled={!canExport}
                    onClick={() => void store.exportMp4()}
                >
                    {busy ? (
                        <Loader2 aria-hidden className='size-3.5 animate-spin' />
                    ) : (
                        <Film aria-hidden className='size-3.5' />
                    )}
                    Export MP4
                </Button>
                <Button
                    size='sm'
                    variant='secondary'
                    className='h-8 gap-1.5 text-xs'
                    aria-disabled={!canExport}
                    onClick={() => void store.exportGif()}
                >
                    <ImageIcon aria-hidden className='size-3.5' />
                    Export GIF
                </Button>
                {output ? (
                    <>
                        <Button asChild size='sm' variant='outline' className='h-8 gap-1.5 text-xs'>
                            <a href={output.url} download={output.name}>
                                <Download aria-hidden className='size-3.5' />
                                Download {output.name} ({bytesToHuman(output.size)})
                            </a>
                        </Button>
                        <div className='basis-full' />
                        {output.mime === 'image/gif' ? (
                            <figure className='flex flex-col gap-1'>
                                <PausableGif
                                    src={output.url}
                                    alt='Rendered GIF result'
                                    className='max-h-96 w-fit max-w-full border border-(--color-border-subtle)'
                                />
                                <figcaption className='text-xs text-muted-foreground'>
                                    Rendered GIF: {output.name} ({bytesToHuman(output.size)})
                                </figcaption>
                            </figure>
                        ) : (
                            <video
                                controls
                                playsInline
                                preload='metadata'
                                src={output.url}
                                className='max-h-96 w-fit max-w-full border border-(--color-border-subtle)'
                                aria-label='Rendered MP4 result'
                            />
                        )}
                    </>
                ) : null}
            </div>

            <MediaJobStatus
                busy={busy}
                progress={progress}
                status={status}
                progressLabel='Export progress'
                onCancel={store.cancel}
            />
        </section>
    )
}
