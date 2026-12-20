import { CopyButton } from '@/core/components/home/resources/components/copy-button'

import { HighlightedCommand } from './highlight'

import '@/core/components/home/resources/styles/resources.css'

type Props = {
    command: string
    label: string
}

export function InstallLine({ command, label }: Props) {
    return (
        <div className='rs-cmd'>
            <code>
                <HighlightedCommand command={command} />
            </code>
            <CopyButton command={command} label={label} />
        </div>
    )
}
