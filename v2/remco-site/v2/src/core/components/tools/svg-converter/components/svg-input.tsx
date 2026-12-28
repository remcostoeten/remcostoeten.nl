import { useRef, useState } from 'react'

import { ClipboardPaste, FileUp, Trash2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'

import { extractSvgs } from '../utils/extract-svgs'

type Props = {
    value: string
    message: string
    count: number
    onChange: (value: string) => void
    onImmediate: (value: string, filenames?: (string | undefined)[]) => void
    onClear: () => void
    onPaste: () => Promise<void>
}

export function SvgInput({
    value,
    message,
    count,
    onChange,
    onImmediate,
    onClear,
    onPaste
}: Props) {
    const [dragging, setDragging] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)

    async function processFiles(files: FileList | File[]) {
        const all = Array.from(files)
        const svgFiles = all.filter((file) => file.name.toLowerCase().endsWith('.svg'))
        const rejected = all.length - svgFiles.length
        if (rejected > 0) {
            toast.warning(
                rejected === 1
                    ? `${all.find((file) => !svgFiles.includes(file))?.name} is not an .svg file and was skipped`
                    : `${rejected} files are not .svg files and were skipped`
            )
        }
        if (!svgFiles.length) return
        let texts: string[]
        try {
            texts = await Promise.all(svgFiles.map((file) => file.text()))
        } catch {
            toast.error('Could not read the selected files')
            return
        }
        const names = svgFiles.flatMap((file, index) =>
            extractSvgs(texts[index]).sources.map(() => file.name)
        )
        onImmediate(texts.join('\n'), names)
    }

    return (
        <section
            className='border-b border-(--color-border-subtle) pb-3'
            aria-labelledby='svg-input-title'
        >
            <div className='mb-2 flex items-center justify-between gap-2'>
                <div>
                    <h2 id='svg-input-title' className='text-sm font-medium'>
                        Source
                    </h2>
                    <p className='font-mono text-[11px] text-muted-foreground'>
                        {count} SVG{count === 1 ? '' : 's'} detected · processed locally
                    </p>
                </div>
                <div className='flex gap-1'>
                    <Button type='button' size='sm' variant='ghost' onClick={onPaste}>
                        <ClipboardPaste aria-hidden className='mr-1.5 size-3.5' />
                        Paste
                    </Button>
                    <Button
                        type='button'
                        size='sm'
                        variant='ghost'
                        onClick={() => fileRef.current?.click()}
                    >
                        <FileUp aria-hidden className='mr-1.5 size-3.5' />
                        Files
                    </Button>
                    <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='size-9'
                        aria-label='Clear SVG input'
                        disabled={!value}
                        onClick={onClear}
                    >
                        <Trash2 aria-hidden className='size-3.5' />
                    </Button>
                </div>
            </div>
            <input
                ref={fileRef}
                className='sr-only'
                type='file'
                aria-label='Upload SVG files'
                tabIndex={-1}
                accept='.svg,image/svg+xml'
                multiple
                onChange={(event) => {
                    if (event.target.files) void processFiles(event.target.files)
                    event.target.value = ''
                }}
            />
            <div
                className={dragging ? 'border-foreground/60' : 'border-(--color-border-subtle)'}
                onDragEnter={(event) => {
                    event.preventDefault()
                    setDragging(true)
                }}
                onDragOver={(event) => event.preventDefault()}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                    event.preventDefault()
                    setDragging(false)
                    void processFiles(event.dataTransfer.files)
                }}
            >
                <label htmlFor='svg-source' className='sr-only'>
                    SVG markup
                </label>
                <textarea
                    id='svg-source'
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    spellCheck={false}
                    placeholder={'Paste <svg> markup or drop .svg files here…'}
                    className='max-h-64 min-h-32 w-full resize-y border border-(--color-border-subtle) bg-(--color-project-card-inner) p-3 font-mono text-xs leading-5 transition-colors outline-none focus-visible:border-foreground/45'
                />
            </div>
            <p role='status' className={message ? 'mt-2 text-xs text-muted-foreground' : 'sr-only'}>
                {message}
            </p>
        </section>
    )
}
