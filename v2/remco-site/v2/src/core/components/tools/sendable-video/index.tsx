'use client'

import { fileSelection, MediaDropzone } from '../components/media-dropzone'
import { MediaTrimPanel } from '../components/media-trim-panel'
import { ExportPanel } from './components/export-panel'
import { ACCEPTED_INPUT, MAX_INPUT_MB } from './constants'
import { useSendableVideoStore } from './hooks/use-sendable-video-store'

export default function SendableVideo() {
    const store = useSendableVideoStore()

    return (
        <div className='flex flex-col gap-3'>
            <MediaDropzone
                selection={fileSelection(store.file)}
                disabled={store.busy}
                accept={ACCEPTED_INPUT}
                emptyTitle='Drop a video'
                chooseLabel='Choose a video'
                emptyHint={`MP4, MOV, MKV, WEBM or AVI up to ${MAX_INPUT_MB} MB. Nothing leaves your browser.`}
                inputLabel='Select a video'
                onSelect={(files) => store.selectFile(files[0] ?? null)}
                onClear={() => store.selectFile(null)}
            />
            {store.fileUrl ? (
                <MediaTrimPanel
                    fileUrl={store.fileUrl}
                    trim={store.trim}
                    duration={store.duration}
                    canUndo={store.canUndoTrim}
                    onMetadata={store.handleMetadata}
                    onChange={store.updateTrim}
                    onCommit={store.commitTrim}
                    onUndo={store.undoTrim}
                    onReset={store.resetTrim}
                />
            ) : null}
            <ExportPanel store={store} />
        </div>
    )
}
