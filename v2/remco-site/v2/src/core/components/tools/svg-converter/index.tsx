'use client'

import { useMemo, useRef, useState } from 'react'

import { useClipboard } from '../hooks/use-clipboard'
import { CodeOutput } from './components/code-output'
import { ExportMenu } from './components/export-menu'
import { SvgDetail } from './components/svg-detail'
import { SvgInput } from './components/svg-input'
import { SvgList } from './components/svg-list'
import { DEFAULT_SETTINGS } from './data/default-settings'
import { useSvgCollection } from './hooks/use-svg-collection'
import type { ExportScope } from './types'
import { generateCombined } from './utils/convert-collection'
import { generateComponent } from './utils/convert-svg'
import { createIconPackage, createIndividualZip } from './utils/create-package'
import { createRegistry } from './utils/create-registry'
import { downloadBlob, downloadText } from './utils/download-file'

export default function SvgConverter() {
    const collection = useSvgCollection()
    const clipboard = useClipboard()
    const [message, setMessage] = useState('')
    const [scope, setScope] = useState<ExportScope>('all')
    const [registry, setRegistry] = useState(false)
    const rootRef = useRef<HTMLDivElement>(null)
    const individual = useMemo(
        () => (collection.focused ? generateComponent(collection.focused) : ''),
        [collection.focused]
    )
    const scopedItems =
        scope === 'selected'
            ? collection.items.filter((item) => collection.selected.has(item.id))
            : collection.items
    const exportItems = scopedItems.filter((item) => item.state !== 'invalid')

    async function paste() {
        const text = await clipboard.paste()
        if (text !== null) collection.processImmediately(text)
    }

    function copy(text: string) {
        return clipboard.copy(text, 'output', 'Copied to clipboard')
    }

    function applyCurrent(targets: Iterable<string>) {
        if (collection.focused) collection.updateSettings(targets, collection.focused.settings)
    }

    function copyCombined() {
        void copy(generateCombined(exportItems, registry))
    }
    function copyRegistry() {
        void copy(createRegistry(exportItems))
    }

    return (
        <div
            ref={rootRef}
            className='ps-card'
            onKeyDown={(event) => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                    event.preventDefault()
                    if (collection.focused)
                        collection.updateSettings([collection.focused.id], {
                            format: true
                        })
                    setMessage('Output formatted.')
                }
                if (
                    (event.metaKey || event.ctrlKey) &&
                    event.shiftKey &&
                    event.key.toLowerCase() === 'c' &&
                    individual
                ) {
                    event.preventDefault()
                    void copy(individual)
                }
            }}
        >
            <span aria-hidden='true' className='ps-marks' />
            <div className='ps-card-in p-3 @3xl:p-4'>
                <p
                    role='status'
                    aria-live='polite'
                    className='mb-4 font-mono text-[11px] text-muted-foreground'
                >
                    {message || 'Nothing is uploaded. Source and exports stay in this browser.'}
                </p>
                <div className='grid grid-cols-1 gap-4 @6xl:grid-cols-[minmax(300px,0.85fr)_minmax(340px,1fr)_minmax(420px,1.25fr)] @6xl:divide-x @6xl:divide-(--color-border-subtle)'>
                    <div className='min-w-0 @6xl:pr-4'>
                        <SvgInput
                            value={collection.input}
                            message={collection.inputMessage}
                            count={collection.items.length}
                            onChange={collection.setInput}
                            onImmediate={collection.processImmediately}
                            onClear={collection.clear}
                            onPaste={paste}
                        />
                        <SvgList
                            items={collection.items}
                            selected={collection.selected}
                            focusedId={collection.focusedId}
                            onSelected={collection.setSelected}
                            onFocus={collection.setFocusedId}
                            onRemove={collection.remove}
                            onReorder={collection.reorder}
                        />
                    </div>
                    <div className='min-w-0 @6xl:px-4'>
                        <SvgDetail
                            item={collection.focused}
                            selectedCount={collection.selected.size}
                            onRename={(value) =>
                                collection.focused &&
                                collection.rename(collection.focused.id, value)
                            }
                            onFilename={(value) =>
                                collection.focused &&
                                collection.updateFilename(collection.focused.id, value)
                            }
                            onChange={(patch) =>
                                collection.focused &&
                                collection.updateSettings([collection.focused.id], patch)
                            }
                            onApplySelected={() => applyCurrent(collection.selected)}
                            onApplyAll={() => applyCurrent(collection.items.map((item) => item.id))}
                        />
                        <ExportMenu
                            items={scopedItems}
                            scope={scope}
                            registry={registry}
                            onScope={setScope}
                            onRegistry={setRegistry}
                            onCopyCombined={copyCombined}
                            onCopyRegistry={copyRegistry}
                            onDownloadCombined={() =>
                                downloadText(generateCombined(exportItems, registry), 'icons.tsx')
                            }
                            onDownloadIndividuals={() =>
                                downloadBlob(
                                    createIndividualZip(exportItems, generateComponent),
                                    'generated-icons.zip'
                                )
                            }
                            onDownloadPackage={() =>
                                downloadBlob(createIconPackage(exportItems), 'generated-icons.zip')
                            }
                        />
                    </div>
                    <div className='min-w-0 @6xl:pl-4'>
                        <CodeOutput
                            item={collection.focused}
                            items={exportItems}
                            individual={individual}
                            registry={registry}
                            onCopy={copy}
                            onDownload={downloadText}
                            onFormat={() =>
                                collection.focused &&
                                collection.updateSettings([collection.focused.id], {
                                    format: true
                                })
                            }
                            onReset={() =>
                                collection.focused &&
                                collection.updateSettings([collection.focused.id], {
                                    ...DEFAULT_SETTINGS,
                                    primaryColor: collection.focused.colors[0]?.value
                                })
                            }
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
