'use client'

import { useState } from 'react'

import { Input } from '@/core/components/tools/ui/input'

type Props = {
    label: string
    value: number
    limit: number
    onCommit: (value: number) => void
}

export function CoordinateInput({ label, value, limit, onCommit }: Props) {
    const [draft, setDraft] = useState(value.toFixed(5))
    const [seen, setSeen] = useState(value)

    if (seen !== value) {
        setSeen(value)
        setDraft(value.toFixed(5))
    }

    function commit() {
        if (draft === value.toFixed(5)) return
        const next = Number(draft.replace(',', '.'))
        if (draft.trim() !== '' && Math.abs(next) <= limit) onCommit(next)
        else setDraft(value.toFixed(5))
    }

    return (
        <Input
            autoComplete='off'
            inputMode='decimal'
            aria-label={label}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onClick={(event) => event.stopPropagation()}
            onBlur={commit}
            onKeyDown={(event) => {
                if (event.key === 'Enter') commit()
            }}
            className='h-7 min-w-0 flex-1 px-1 font-mono text-xs'
        />
    )
}
