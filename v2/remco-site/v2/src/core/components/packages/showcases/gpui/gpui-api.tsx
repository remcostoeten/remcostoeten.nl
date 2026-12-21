'use client'

import { HighlightedLine } from '@/core/components/packages/code/highlight'
import { symbolDocs } from '@/core/components/packages/showcases/empty-states/symbol-docs'
import { CodeHover } from '@/core/components/packages/showcases/wall/code-hover'

import { gpuiApi } from './content'

const docs = symbolDocs.gpui

export function GpuiApi() {
    return (
        <CodeHover
            as='div'
            className='transition-colors duration-150 ease-out outline-none focus-visible:bg-foreground/4'
            docs={docs}
            label='Builder API'
        >
            <dl className='pk-list'>
                {gpuiApi.map(({ name, description }) => (
                    <div key={name}>
                        <dt>
                            <span className='text-[hsl(var(--sh-faint))]'>
                                <HighlightedLine line={name} symbols={docs} />
                            </span>
                        </dt>
                        <dd>{description}</dd>
                    </div>
                ))}
            </dl>
        </CodeHover>
    )
}
