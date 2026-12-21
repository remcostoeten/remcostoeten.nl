import { CopyButton } from '@/core/components/packages/showcases/wall/copy-button'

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
            <span className='flex pr-1.5'>
                <CopyButton label={label} text={command} />
            </span>
        </div>
    )
}
