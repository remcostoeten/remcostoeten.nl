'use client'

import { ResizeHandle, useResizableHeight } from '../components/resize-handle'
import { FilterControls } from './components/filter-controls'
import { InputPanel } from './components/input-panel'
import { OutputPanel } from './components/output-panel'
import { useLinkExtractorStore } from './hooks/use-link-extractor-store'

export default function LinkExtractorTool() {
    const store = useLinkExtractorStore()
    const resize = useResizableHeight()

    return (
        <div className='flex flex-col gap-3'>
            <FilterControls store={store} />
            <div className='flex flex-col'>
                <div className='grid grid-cols-1 gap-3 @5xl:grid-cols-2'>
                    <InputPanel store={store} resize={resize} />
                    <OutputPanel store={store} resize={resize} />
                </div>
                <ResizeHandle resize={resize} label='Resize input and output' />
            </div>
        </div>
    )
}
