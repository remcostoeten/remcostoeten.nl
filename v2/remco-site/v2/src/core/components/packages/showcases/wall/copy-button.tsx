'use client'

import { useCopy } from '@/core/components/packages/hooks/use-copy'
import { cn } from '@/core/utils/cn'

import { CopyMark } from './copy-mark'

type Props = {
    text: string
    label: string
}

/**
 * @name CopyButton
 * @description Icon button that copies a text and shows the result next to the icon for a moment.
 * @example
 * <CopyButton label="Copy Cargo.toml" text={cargoToml} />
 */
export function CopyButton({ text, label }: Props) {
    const { status, copy } = useCopy(text)

    return (
        <button
            aria-label={label}
            className={cn(
                'pk-copy relative flex shrink-0 cursor-pointer items-center gap-2 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none after:absolute after:-inset-3 hover:text-foreground focus-visible:text-foreground',
                status && 'text-foreground'
            )}
            data-copied={status === 'Copied' ? '' : undefined}
            onClick={() => void copy()}
            type='button'
        >
            <span
                aria-live='polite'
                className={cn('transition-opacity duration-150 ease-out', !status && 'opacity-0')}
            >
                {status}
            </span>
            <CopyMark done={status === 'Copied'} />
        </button>
    )
}
