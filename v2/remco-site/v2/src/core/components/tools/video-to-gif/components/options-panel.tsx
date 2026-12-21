'use client'

import { SegmentedControl } from '../../components/segmented-control'
import { FPS_OPTIONS, QUALITY_OPTIONS, WIDTH_OPTIONS } from '../constants'
import type { VideoToGifStore } from '../hooks/use-video-to-gif-store'

type Props = {
    store: VideoToGifStore
}

export function OptionsPanel({ store }: Props) {
    const { busy, options } = store

    return (
        <section
            aria-label='GIF settings'
            className='tool-panel flex flex-wrap items-center gap-x-4 gap-y-2 p-3'
        >
            <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Framerate</span>
                <SegmentedControl
                    label='Framerate'
                    value={options.fps}
                    segments={FPS_OPTIONS}
                    disabled={busy}
                    onChange={(value) => store.setFps(value)}
                />
            </div>
            <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Width</span>
                <SegmentedControl
                    label='Width'
                    value={options.width}
                    segments={WIDTH_OPTIONS}
                    disabled={busy}
                    onChange={(value) => store.setWidth(value)}
                />
            </div>
            <div className='flex items-center gap-2'>
                <span className='text-xs text-muted-foreground'>Quality</span>
                <SegmentedControl
                    label='Quality'
                    value={options.quality}
                    segments={QUALITY_OPTIONS}
                    disabled={busy}
                    onChange={(value) => store.setQuality(value)}
                />
            </div>
        </section>
    )
}
