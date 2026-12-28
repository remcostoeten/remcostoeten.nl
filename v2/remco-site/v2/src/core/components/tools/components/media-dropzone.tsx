'use client'

import { useEffect, useRef, useState, type DragEvent } from 'react'

import { installIconHover } from '@/core/components/packages/animated-icons/icon-frame'
import { AnimatedUploadIcon } from '@/core/components/packages/animated-icons/icons/upload'
import { EmptyState } from '@/core/components/packages/empty-state/empty-state'
import { UploadIllustration } from '@/core/components/packages/empty-state/illustrations'
import { cn } from '@/core/utils/cn'

import { bytesToHuman } from '../utils/format'

type MediaSelection = {
    name: string
    detail: string
}

/**
 * @name fileSelection
 * @description Describes a single selected file for the media dropzone, or null when nothing is selected.
 * @example <MediaDropzone selection={fileSelection(store.file)} />
 */
export function fileSelection(file: File | null): MediaSelection | null {
    if (!file) return null
    return { name: file.name, detail: bytesToHuman(file.size) }
}

type Props = {
    selection: MediaSelection | null
    disabled: boolean
    accept: string
    multiple?: boolean
    emptyTitle: string
    emptyHint: string
    chooseLabel: string
    inputLabel: string
    onSelect: (files: FileList) => void
    onClear: () => void
}

export function MediaDropzone({
    selection,
    disabled,
    accept,
    multiple = false,
    emptyTitle,
    emptyHint,
    chooseLabel,
    inputLabel,
    onSelect,
    onClear
}: Props) {
    const [dragging, setDragging] = useState(false)
    const [notice, setNotice] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const selected = selection !== null
    const wasSelected = useRef(selected)

    useEffect(() => installIconHover(), [])

    useEffect(() => {
        if (wasSelected.current === selected) return
        wasSelected.current = selected
        if (!navigator.userActivation.hasBeenActive || document.activeElement !== document.body)
            return
        containerRef.current
            ?.querySelector<HTMLElement>(selected ? '[data-replace]' : 'button')
            ?.focus()
    }, [selected])

    function select(files: FileList) {
        const ignored = multiple ? 0 : files.length - 1
        setNotice(
            ignored > 0
                ? `Only the first file is used, ${ignored} other ${ignored === 1 ? 'file was' : 'files were'} ignored.`
                : null
        )
        onSelect(files)
    }

    function openPicker() {
        if (!disabled) inputRef.current?.click()
    }

    function handleDragOver(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()
        if (!disabled) setDragging(true)
    }

    function handleDragLeave(event: DragEvent<HTMLDivElement>) {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        setDragging(false)
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault()
        setDragging(false)
        if (disabled || event.dataTransfer.files.length === 0) return
        select(event.dataTransfer.files)
    }

    const input = (
        <input
            ref={inputRef}
            type='file'
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            aria-label={inputLabel}
            className='sr-only'
            tabIndex={-1}
            onChange={(event) => {
                if (event.target.files && event.target.files.length > 0) select(event.target.files)
                event.target.value = ''
            }}
        />
    )

    const noticeLine = notice ? (
        <p aria-hidden='true' className='px-3.5 pb-3 font-mono text-[11px] text-muted-foreground'>
            {notice}
        </p>
    ) : null

    const noticeStatus = (
        <p role='status' className='sr-only'>
            {notice}
        </p>
    )

    if (selection) {
        return (
            <>
                <div
                    ref={containerRef}
                    data-icon-trigger=''
                    data-dragging={dragging || undefined}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={cn(
                        'ps-card data-dragging:border-foreground/40!',
                        disabled && 'opacity-60'
                    )}
                >
                    <span aria-hidden='true' className='ps-marks' />
                    <div className='ps-card-in flex items-center gap-3 px-3.5 py-3'>
                        {input}
                        <AnimatedUploadIcon size={18} className='shrink-0 text-muted-foreground' />
                        <div className='flex min-w-0 flex-1 flex-col'>
                            <span className='truncate text-sm font-medium text-foreground'>
                                {selection.name}
                            </span>
                            <span className='font-mono text-[11px] text-muted-foreground'>
                                {selection.detail}
                            </span>
                        </div>
                        <button
                            type='button'
                            data-replace=''
                            disabled={disabled}
                            onClick={openPicker}
                            className='btn shrink-0 rounded-sm px-2.5 py-1.5 disabled:cursor-not-allowed'
                        >
                            Replace
                        </button>
                        <button
                            type='button'
                            disabled={disabled}
                            aria-label={`Remove ${selection.name}`}
                            onClick={() => {
                                setNotice(null)
                                onClear()
                            }}
                            className='btn shrink-0 rounded-sm px-2.5 py-1.5 disabled:cursor-not-allowed'
                        >
                            Remove
                        </button>
                    </div>
                    {noticeLine}
                </div>
                {noticeStatus}
            </>
        )
    }

    return (
        <>
            <div
                ref={containerRef}
                data-icon-trigger=''
                data-dragging={dragging || undefined}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={cn(
                    'ps-card data-dragging:border-foreground/40!',
                    disabled && 'opacity-60'
                )}
            >
                <span aria-hidden='true' className='ps-marks' />
                <div className='ps-card-in bg-[radial-gradient(70%_90%_at_50%_0%,color-mix(in_oklab,var(--foreground)_5%,transparent),transparent_70%)]'>
                    {input}
                    <EmptyState
                        animated
                        loop={dragging ? 'float' : false}
                        headingLevel='h2'
                        illustration={<UploadIllustration />}
                        title={dragging ? 'Drop to load it' : emptyTitle}
                        description={emptyHint}
                        actions={[
                            {
                                id: 'choose',
                                label: chooseLabel,
                                icon: <AnimatedUploadIcon />,
                                variant: 'secondary',
                                disabled,
                                onClick: openPicker
                            }
                        ]}
                        className='min-h-80'
                        style={{ fontFamily: 'inherit' }}
                    />
                    {noticeLine}
                </div>
            </div>
            {noticeStatus}
        </>
    )
}
