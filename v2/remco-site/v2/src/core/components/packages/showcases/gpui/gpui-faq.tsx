import {
    ActivityIllustration,
    CalendarIllustration,
    ProjectIllustration,
    RecordIllustration,
    SearchIllustration,
    UploadIllustration
} from '@/core/components/packages/empty-state/illustrations'
import { TerminalIllustration } from '@/core/components/packages/empty-state/motion-illustrations'
import {
    DomainsIllustration,
    IntegrationsIllustration
} from '@/core/components/packages/empty-state/scene-illustrations'
import { LoopWhileVisible } from '@/core/components/packages/showcases/wall/loop-while-visible'
import { Peek } from '@/core/components/packages/showcases/wall/peek'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'

import { gpuiFaq } from './content'

type Question = (typeof gpuiFaq)[number]['question']

const tokens =
    '[--es-background:var(--color-page-bg)] [--es-border:var(--border)] [--es-foreground:var(--foreground)] [--es-muted:var(--muted-foreground)] [--es-surface:var(--color-page-bg)]'

const drawings: Record<Question, React.ReactNode> = {
    'What is GPUI?': <TerminalIllustration />,
    'How do I add an empty state to a GPUI app?': <ProjectIllustration className='-mx-9' />,
    'Which GPUI version does gpui-empty-states support?': <CalendarIllustration />,
    'Does it need an AssetSource or image files?': <UploadIllustration />,
    'Can I use it with gpui-component or gpui-kit?': <IntegrationsIllustration />,
    'Can GPUI run in the browser?': <DomainsIllustration />,
    'Is there an editor or playground for gpui-empty-states?': <RecordIllustration />,
    'Is the illustration picker on this page GPUI?': <SearchIllustration />,
    'What does the looping animation cost?': <ActivityIllustration />
}

export function GpuiFaq() {
    return (
        <>
            <SectionBand />
            <RevealSection className='ps-sec pk [content-visibility:visible]!' id='faq'>
                <header className='ps-head'>
                    <h2>Questions about GPUI empty states</h2>
                </header>
                <Peek more={`View all ${gpuiFaq.length} questions`}>
                    <LoopWhileVisible>
                        <ul className={tokens}>
                            {gpuiFaq.map(({ question, answer }) => (
                                <li
                                    className='flex items-center gap-6 border-(--color-border-subtle) py-5.5 pr-6 pl-4 not-first:border-t max-sm:gap-3 max-sm:pr-4 max-sm:pl-2'
                                    key={question}
                                >
                                    <div
                                        aria-hidden='true'
                                        className='flex h-20 w-26 shrink-0 items-center justify-center text-foreground max-sm:w-20 [&>*]:shrink-0 [&>*]:scale-75 max-sm:[&>*]:scale-55'
                                    >
                                        {drawings[question]}
                                    </div>
                                    <div className='min-w-0'>
                                        <h3 className='text-[13.5px] leading-5 font-medium text-balance'>
                                            {question}
                                        </h3>
                                        <p className='mt-1 max-w-[62ch] text-[12.5px] leading-[1.55] text-pretty text-muted-foreground'>
                                            {answer}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </LoopWhileVisible>
                </Peek>
            </RevealSection>
        </>
    )
}
