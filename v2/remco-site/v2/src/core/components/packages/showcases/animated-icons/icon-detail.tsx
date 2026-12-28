'use client'

import { useEffect, useRef, useState } from 'react'

import {
    type AnimatedIconProps,
    playIcon
} from '@/core/components/packages/animated-icons/icon-frame'
import { useCopy } from '@/core/components/packages/hooks/use-copy'
import { useInView } from '@/core/hooks/use-in-view'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import { cn } from '@/core/utils/cn'

import { CopyMark } from '../wall/copy-mark'
import { DetailFrame } from '../wall/detail-frame'
import type { WallDetailProps } from '../wall/wall'
import type { IconEntry } from './entries'
import { IconPropEditor } from './icon-prop-editor'
import { buildIconPrompt } from './prompt'
import {
    buildIconUsage,
    iconDefaults,
    iconDocs,
    iconInstall,
    loopInterval,
    type IconTrigger
} from './usage'

const hints: Record<IconTrigger, string> = {
    hover: 'Plays on hover and keyboard focus',
    click: 'Plays on click',
    loop: `Plays every ${loopInterval / 1000} seconds`
}

const largeSize = 88

type InstallProps = Pick<WallDetailProps<IconEntry>, 'entry' | 'side'>

function InstallButton({ entry, side }: InstallProps) {
    const { status, copy } = useCopy(iconInstall(entry))

    return (
        <button
            aria-label={`Copy the install command of the ${entry.name} icon`}
            className={cn(
                'absolute top-4 flex cursor-copy items-center gap-2 font-mono text-[11px] transition-colors duration-150 ease-out outline-none after:absolute after:-inset-x-2 after:-inset-y-3.5 hover:text-foreground focus-visible:text-foreground',
                side === 'right' ? 'left-5' : 'right-5',
                status ? 'text-foreground' : 'text-muted-foreground'
            )}
            onClick={() => void copy()}
            type='button'
        >
            <span aria-live='polite'>{status ?? 'Install'}</span>
            <CopyMark done={status === 'Copied'} />
        </button>
    )
}

export function IconDetail({ entry, ...panel }: WallDetailProps<IconEntry>) {
    const stageRef = useRef<HTMLDivElement>(null)
    const visible = useInView(stageRef)
    const still = useReducedMotion()
    const [values, setValues] = useState(iconDefaults)
    const { trigger, on } = values
    const edited = JSON.stringify(values) !== JSON.stringify(iconDefaults)
    const triggerProps = trigger === 'hover' ? { 'data-icon-trigger': '' } : {}
    const code = buildIconUsage(entry, values)
    const strokeWidth = Number(values.stroke)

    function play() {
        for (const icon of stageRef.current?.querySelectorAll<SVGSVGElement>('.animated-icon') ??
            [])
            playIcon(icon)
    }

    useEffect(() => {
        if (trigger !== 'loop' || !visible || still) return
        const interval = setInterval(() => {
            if (!stageRef.current?.closest('[inert]')) play()
        }, loopInterval)
        return () => clearInterval(interval)
    }, [trigger, visible, still])

    function press() {
        if (entry.state) setValues((current) => ({ ...current, on: !current.on }))
        play()
    }

    function draw(props: AnimatedIconProps) {
        const iconProps = { ...props, strokeWidth, className: 'pointer-events-none' }
        return entry.state ? entry.state.render(on, iconProps) : <entry.Icon {...iconProps} />
    }

    return (
        <DetailFrame
            {...panel}
            code={code}
            prompt={buildIconPrompt(entry, values, code)}
            docs={iconDocs}
            editor={
                <IconPropEditor
                    entry={entry}
                    onChange={(change) => setValues((current) => ({ ...current, ...change }))}
                    values={values}
                />
            }
            onReset={edited ? () => setValues(iconDefaults) : undefined}
            previewClassName='min-h-72'
        >
            <InstallButton entry={entry} side={panel.side} />
            <div className='flex w-full flex-col items-center gap-5' ref={stageRef}>
                <button
                    {...triggerProps}
                    aria-label={`Play the ${entry.name} icon`}
                    aria-pressed={entry.state ? on : undefined}
                    className='flex size-32 cursor-pointer items-center justify-center rounded-md text-foreground transition-colors duration-150 ease-out outline-none focus-visible:bg-foreground/6'
                    onClick={press}
                    type='button'
                >
                    {draw({ size: largeSize })}
                </button>
                {trigger === 'loop' ? (
                    <div className='flex h-9 items-center'>
                        {draw({ size: Number(values.size) })}
                    </div>
                ) : (
                    <button
                        {...triggerProps}
                        aria-pressed={entry.state ? on : undefined}
                        className='inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-md bg-foreground/8 px-3 text-[13px] text-foreground transition-colors duration-150 ease-out outline-none hover:bg-foreground/12 focus-visible:bg-foreground/16'
                        onClick={press}
                        type='button'
                    >
                        {draw({ size: Number(values.size) })}
                        {entry.name}
                    </button>
                )}
            </div>
            <p className='absolute inset-x-5 bottom-3 text-center font-mono text-[11px] text-muted-foreground'>
                {hints[trigger]}
            </p>
        </DetailFrame>
    )
}
