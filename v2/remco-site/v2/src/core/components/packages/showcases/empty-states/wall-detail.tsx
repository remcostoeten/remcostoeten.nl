'use client'

import { useEffect, useRef, useState } from 'react'

import { EmptyState } from '@/core/components/packages/empty-state/empty-state'

import { DetailFrame } from '../wall/detail-frame'
import type { WallDetailProps } from '../wall/wall'
import type { DemoEntry, DemoValues } from './entries'
import type { Framework } from './framework'
import { useFramework } from './framework-context'
import { buildStatePrompt } from './prompt'
import { PropEditor } from './prop-editor'
import { buildRustUsage, rustCall, rustLink } from './rust-usage'
import { symbolDocs } from './symbol-docs'
import {
    actionLabel,
    buildUsage,
    parseEntrance,
    parseLoop,
    parsePointer,
    supportedValues
} from './usage'

const colors = {
    background: 'var(--color-page-bg)',
    foreground: 'var(--foreground)',
    muted: 'var(--muted-foreground)',
    border: 'var(--border)',
    surface: 'var(--color-page-bg)'
}

function importLines(entry: DemoEntry) {
    return [
        'import { EmptyState } from "@/components/empty-state/empty-state";',
        `import { ${entry.imports.join(', ')} } from "@/components/empty-state/${entry.source ?? 'illustrations'}";`
    ]
}

function startValues(entry: DemoEntry): DemoValues {
    return {
        ...entry.defaults,
        size: entry.size ?? 'md',
        showActions: false,
        showGuides: false,
        showLink: false
    }
}

function usageCode(framework: Framework, entry: DemoEntry, values: DemoValues) {
    if (framework === 'gpui') return buildRustUsage(entry, values)
    return [...importLines(entry), '', buildUsage(entry, values)].join('\n')
}

export function WallDetail({ entry, install, ...panel }: WallDetailProps<DemoEntry>) {
    const { framework, switched } = useFramework()
    const isGpui = framework === 'gpui'
    const previewRef = useRef<HTMLDivElement>(null)
    const [pressed, setPressed] = useState('')
    const [replay, setReplay] = useState(0)
    const [chosen, setValues] = useState(() => startValues(entry))
    const values = supportedValues(framework, entry, chosen)
    const initial = startValues(entry)
    const speed = Number(values.speed)
    const edited =
        JSON.stringify(values) !== JSON.stringify(supportedValues(framework, entry, initial))
    const code = usageCode(framework, entry, values)

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            for (const animation of previewRef.current?.getAnimations({ subtree: true }) ?? []) {
                if (animation.effect?.getTiming().iterations === Infinity)
                    animation.playbackRate = speed
            }
        })
        return () => cancelAnimationFrame(frame)
    }, [speed, values.loop, values.variant, replay])

    function update(key: keyof DemoValues, value: string | boolean) {
        setValues((current) => ({ ...current, [key]: value }))
        if (key === 'animated') setReplay((count) => count + 1)
    }

    return (
        <DetailFrame
            {...panel}
            code={code}
            prompt={buildStatePrompt(framework, entry, install, code)}
            docs={symbolDocs[framework]}
            editor={
                <PropEditor entry={entry} framework={framework} onChange={update} values={values} />
            }
            language={framework}
            onReset={edited ? () => setValues(initial) : undefined}
            previewClassName='sm:[&_.grid-cols-2]:grid-cols-1'
            previewRef={previewRef}
            switched={switched}
        >
            <EmptyState
                actions={
                    values.showActions
                        ? entry.actions.map((action, index) => ({
                              id: action.id,
                              label: actionLabel(values, index),
                              icon: action.icon,
                              variant: action.variant,
                              onClick: () =>
                                  setPressed(
                                      `This button calls ${isGpui ? rustCall(action) : action.call}(), which you write.`
                                  )
                          }))
                        : []
                }
                animated={parseEntrance(values.animated)}
                colors={colors}
                description={values.description}
                guides={
                    values.showGuides
                        ? entry.guides?.items.map(({ id, label, icon, href }) => ({
                              id,
                              label,
                              icon,
                              href,
                              onClick: (event) => {
                                  event.preventDefault()
                                  setPressed(
                                      isGpui
                                          ? `This guide opens ${rustLink(href)}.`
                                          : `This guide links to ${href} in your app.`
                                  )
                              }
                          }))
                        : undefined
                }
                guidesTitle={entry.guides?.title}
                headingLevel='p'
                illustration={
                    <div style={{ zoom: values.scale }}>{entry.illustration(values.variant)}</div>
                }
                key={replay}
                link={
                    entry.link && values.showLink
                        ? {
                              label: (
                                  <>
                                      Learn more about <strong>{values.linkTopic}</strong>
                                  </>
                              ),
                              href: entry.link.href,
                              onClick: (event) => {
                                  event.preventDefault()
                                  setPressed(
                                      isGpui
                                          ? `This link opens ${rustLink(entry.link?.href ?? '')}.`
                                          : `This link opens ${entry.link?.href} in your app.`
                                  )
                              }
                          }
                        : undefined
                }
                loop={parseLoop(entry, values.loop)}
                pointer={parsePointer(values.pointer)}
                size={values.size === 'lg' ? 'lg' : 'md'}
                style={{ minHeight: 0, paddingBlock: 0 }}
                title={values.title}
            />
            <p
                aria-live='polite'
                className='absolute inset-x-5 bottom-3 text-center font-mono text-[11px] text-muted-foreground'
            >
                {pressed}
            </p>
        </DetailFrame>
    )
}
