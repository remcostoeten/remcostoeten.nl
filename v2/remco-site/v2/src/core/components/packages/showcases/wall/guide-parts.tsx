import { CodeFrame } from '@/core/components/packages/code/code-frame'
import { CodeLines } from '@/core/components/packages/code/code-lines'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'

import { CopyButton } from './copy-button'

type SectionProps = {
    id: string
    title: string
    children: React.ReactNode
}

type StepProps = {
    title: string
    text: React.ReactNode
    children: React.ReactNode
}

type SnippetProps = {
    code: string
    label: string
}

export const codeClass =
    'font-mono text-[11px] leading-5 text-[hsl(var(--sh-faint))] [font-variant-ligatures:none]'

export function Section({ id, title, children }: SectionProps) {
    return (
        <>
            <SectionBand />
            <RevealSection className='ps-sec pk [content-visibility:visible]!' id={id}>
                <header className='ps-head'>
                    <h2>{title}</h2>
                </header>
                {children}
            </RevealSection>
        </>
    )
}

export function Snippet({ code, label }: SnippetProps) {
    return (
        <CodeFrame text={code}>
            <pre className={`px-3 pt-2.5 pb-9 ${codeClass}`}>
                <CodeLines code={code} />
            </pre>
            <div className='absolute right-3 bottom-2.5'>
                <CopyButton label={label} text={code} />
            </div>
        </CodeFrame>
    )
}

export function Strong({ children }: { children: React.ReactNode }) {
    return <b className='font-normal text-[hsl(var(--sh-soft))]'>{children}</b>
}

export function Branch({ children }: { children: React.ReactNode }) {
    return <span className='text-[hsl(var(--sh-faint)/0.7)]'>{children}</span>
}

export function Folder({ name }: { name: string }) {
    return (
        <>
            <span className='text-[color-mix(in_oklab,hsl(var(--sh-function))_75%,hsl(var(--sh-faint)))]'>
                {name}
            </span>
            <Branch>/</Branch>
        </>
    )
}

export function Extension({ children }: { children: React.ReactNode }) {
    return (
        <span className='text-[color-mix(in_oklab,hsl(var(--sh-tag))_65%,hsl(var(--sh-faint)))]'>
            {children}
        </span>
    )
}

export function Step({ title, text, children }: StepProps) {
    return (
        <div className='grid items-center gap-x-8 gap-y-4 border-(--color-border-subtle) p-6 not-first:border-t sm:grid-cols-[minmax(0,1fr)_18.75rem]'>
            <div>
                <h3 className='text-[13.5px] leading-5 font-medium'>{title}</h3>
                <p className='mt-1 max-w-[44ch] text-[13px] leading-[1.6] text-pretty text-muted-foreground [&_code]:font-mono [&_code]:text-[11px] [&_code]:text-foreground'>
                    {text}
                </p>
            </div>
            <div className='min-w-0'>{children}</div>
        </div>
    )
}
