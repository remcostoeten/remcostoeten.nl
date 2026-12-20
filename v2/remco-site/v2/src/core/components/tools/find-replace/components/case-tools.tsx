'use client'

import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'

import type { FindReplaceStore } from '../hooks/use-find-replace-store'
import { convertCase } from '../utils/line-tools'
import type { CaseKind } from '../utils/line-tools'

const CASES: { kind: CaseKind; label: string }[] = [
    { kind: 'lower', label: 'lower case' },
    { kind: 'upper', label: 'UPPER CASE' },
    { kind: 'title', label: 'Title Case' },
    { kind: 'sentence', label: 'Sentence case' },
    { kind: 'camel', label: 'camelCase' },
    { kind: 'pascal', label: 'PascalCase' },
    { kind: 'snake', label: 'snake_case' },
    { kind: 'kebab', label: 'kebab-case' },
    { kind: 'constant', label: 'CONSTANT_CASE' }
]

type Props = {
    store: FindReplaceStore
}

export function CaseTools({ store }: Props) {
    const { workspace, commitInput } = store

    function apply(kind: CaseKind, label: string) {
        if (workspace.input === '') {
            toast.info('Add some text first')
            return
        }
        const result = convertCase(workspace.input, kind)
        if (result === workspace.input) {
            toast.info('Nothing to change')
            return
        }
        commitInput(result)
        toast.success(`Converted to ${label}`)
    }

    return (
        <div
            role='group'
            aria-label='Letter case'
            className='tool-panel flex flex-wrap items-center gap-1 p-2'
        >
            {CASES.map((item) => (
                <Button
                    key={item.kind}
                    variant='ghost'
                    size='sm'
                    className='h-7 px-2 font-mono text-[11px] font-normal text-muted-foreground hover:text-foreground'
                    onClick={() => apply(item.kind, item.label)}
                >
                    {item.label}
                </Button>
            ))}
        </div>
    )
}
