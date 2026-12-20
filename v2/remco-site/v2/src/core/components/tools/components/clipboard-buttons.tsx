'use client'

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { Check, ClipboardPaste, Copy } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

const CONFIRM_MS = 1200

const SWAP_CLASSES =
    'absolute inset-0 m-auto transition-[opacity,scale] duration-150 ease-(--ease-out-quint)'

function useConfirm() {
    const [confirmed, setConfirmed] = useState(false)
    const timerRef = useRef(0)

    useEffect(() => () => window.clearTimeout(timerRef.current), [])

    function confirm() {
        setConfirmed(true)
        window.clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setConfirmed(false), CONFIRM_MS)
    }

    return [confirmed, confirm] as const
}

function SwapIcon({
    confirmed,
    icon,
    iconClassName
}: {
    confirmed: boolean
    icon: ReactNode
    iconClassName: string
}) {
    return (
        <span aria-hidden className={cn('relative', iconClassName)}>
            <span
                className={cn(
                    SWAP_CLASSES,
                    'flex items-center justify-center',
                    confirmed ? 'scale-80 opacity-0' : 'scale-100 opacity-100'
                )}
            >
                {icon}
            </span>
            <Check
                className={cn(
                    SWAP_CLASSES,
                    iconClassName,
                    confirmed ? 'scale-100 opacity-100' : 'scale-80 opacity-0'
                )}
            />
        </span>
    )
}

type BaseProps = {
    label?: string
    tipAlign?: 'start' | 'end'
    disabled?: boolean
    className?: string
    iconClassName?: string
}

type CopyProps = BaseProps & {
    text: string | (() => string)
}

/**
 * @name CopyButton
 * @description Icon button that copies text and confirms it by turning its icon into a check for a moment. Only a failure shows a toast.
 * @example <CopyButton text={output} label="Copy output" />
 */
export function CopyButton({
    text,
    label = 'Copy',
    tipAlign,
    disabled,
    className,
    iconClassName = 'size-3.5'
}: CopyProps) {
    const [confirmed, confirm] = useConfirm()

    async function copy() {
        try {
            await navigator.clipboard.writeText(typeof text === 'function' ? text() : text)
            confirm()
        } catch {
            toast.error('Clipboard access was denied')
        }
    }

    return (
        <Button
            variant='ghost'
            size='sm'
            className={cn('size-7 p-0 text-muted-foreground hover:text-foreground', className)}
            tip={confirmed ? 'Copied' : label}
            tipAlign={tipAlign}
            disabled={disabled}
            onClick={() => void copy()}
        >
            <SwapIcon
                confirmed={confirmed}
                icon={<Copy className={iconClassName} />}
                iconClassName={iconClassName}
            />
        </Button>
    )
}

type PasteProps = BaseProps & {
    onPaste: (text: string) => void
}

/**
 * @name PasteButton
 * @description Icon button that reads the clipboard and hands the text to `onPaste`, confirming with a check. An empty clipboard or denied access shows a toast.
 * @example <PasteButton onPaste={setInput} />
 */
export function PasteButton({
    onPaste,
    label = 'Paste from clipboard',
    tipAlign,
    disabled,
    className,
    iconClassName = 'size-3.5'
}: PasteProps) {
    const [confirmed, confirm] = useConfirm()

    async function paste() {
        try {
            const text = await navigator.clipboard.readText()
            if (text === '') {
                toast.info('Clipboard is empty')
                return
            }
            onPaste(text)
            confirm()
        } catch {
            toast.error('Clipboard access was denied')
        }
    }

    return (
        <Button
            variant='ghost'
            size='sm'
            className={cn('size-7 p-0 text-muted-foreground hover:text-foreground', className)}
            tip={confirmed ? 'Pasted' : label}
            tipAlign={tipAlign}
            disabled={disabled}
            onClick={() => void paste()}
        >
            <SwapIcon
                confirmed={confirmed}
                icon={<ClipboardPaste className={iconClassName} />}
                iconClassName={iconClassName}
            />
        </Button>
    )
}
