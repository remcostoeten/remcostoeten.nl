'use client'

import { fileSelection, MediaDropzone } from '../components/media-dropzone'
import { PausableGif } from '../components/pausable-gif'
import { ConvertPanel } from './components/convert-panel'
import { ACCEPTED_INPUT, MAX_INPUT_MB } from './constants'
import { useGifToVideoStore } from './hooks/use-gif-to-video-store'

export default function GifToVideo() {
    const store = useGifToVideoStore()

    return (
        <div className='flex flex-col gap-3'>
            <MediaDropzone
                selection={fileSelection(store.file)}
                disabled={store.busy}
                accept={ACCEPTED_INPUT}
                emptyTitle='Drop an animated GIF'
                chooseLabel='Choose a GIF'
                emptyHint={`Animated GIF up to ${MAX_INPUT_MB} MB. Nothing leaves your browser.`}
                inputLabel='Select a GIF'
                onSelect={(files) => store.selectFile(files[0] ?? null)}
                onClear={() => store.selectFile(null)}
            />
            {store.fileUrl && !store.output ? (
                <figure className='flex flex-col gap-1'>
                    <PausableGif
                        src={store.fileUrl}
                        alt='Source GIF'
                        className='max-h-72 w-fit max-w-full border border-(--color-border-subtle)'
                    />
                    <figcaption className='text-xs text-muted-foreground'>Source GIF</figcaption>
                </figure>
            ) : null}
            <ConvertPanel store={store} />
        </div>
    )
}
