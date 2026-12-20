import {
    InboxIllustration,
    OfflineIllustration,
    ProjectIllustration,
    RecordIllustration,
    SearchIllustration
} from '@/core/components/packages/empty-state/illustrations'
import { cn } from '@/core/utils/cn'

import { CopyButton } from '../wall/copy-button'
import {
    Branch,
    codeClass,
    Extension,
    Folder,
    Section,
    Step,
    Strong,
    Text
} from '../wall/guide-parts'
import { LoopWhileVisible } from '../wall/loop-while-visible'
import { EntrancePicker } from './entrance-picker'
import { wallEntries } from './entries'

type PartProps = {
    name: string
    text: string
    side: 'left' | 'right'
    className?: string
    children: React.ReactNode
}

const tokens =
    '[--es-background:var(--color-page-bg)] [--es-border:var(--border)] [--es-foreground:var(--foreground)] [--es-muted:var(--muted-foreground)] [--es-surface:var(--color-page-bg)]'

const moments = [
    {
        title: 'First use',
        text: 'Nothing has been made yet. Say what will appear here and give the first step.',
        example: 'No projects yet',
        drawing: <ProjectIllustration className='-mx-9' />
    },
    {
        title: 'No results',
        text: 'The search matched nothing. Suggest another term and offer a way to clear it.',
        example: 'No results found',
        drawing: <SearchIllustration />
    },
    {
        title: 'All done',
        text: 'The list is empty because the work is finished. Say so, and leave the button out.',
        example: 'All caught up',
        drawing: <InboxIllustration />
    },
    {
        title: 'Something failed',
        text: "The data exists but didn't load. Say what went wrong and offer a retry.",
        example: "You're offline",
        drawing: <OfflineIllustration />
    }
]

const themes = [
    { name: 'light', surface: '#ffffff', ink: '#161616' },
    { name: 'dark', surface: '#111010', ink: '#fafafa' },
    { name: 'custom', surface: '#1d1a3a', ink: '#b9b0ff' }
]

const files = ['empty-state', 'illustrations', 'motion-illustrations']

const ownButtonExample = `<EmptyState title="No records yet">
  <Button>Connect source</Button>
</EmptyState>`

function Part({ name, text, side, className, children }: PartProps) {
    const isLeft = side === 'left'
    return (
        <div
            className={cn(
                'transition-opacity duration-200 ease-out max-sm:contents sm:grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:group-has-[[data-label]:hover]/parts:not-has-[[data-label]:hover]:opacity-25',
                className
            )}
        >
            <div
                aria-hidden='true'
                className='max-sm:order-1 max-sm:mb-3 sm:col-start-2 sm:row-start-1'
            >
                {children}
            </div>
            <div
                className={cn(
                    'relative flex items-center gap-2.5 border-(--color-border-subtle) max-sm:order-2 max-sm:border-t max-sm:py-2.5 sm:row-start-1',
                    isLeft
                        ? 'sm:col-start-1 sm:pr-2.5'
                        : 'sm:col-start-3 sm:flex-row-reverse sm:pl-2.5'
                )}
                data-label=''
            >
                <h3
                    className={cn(
                        'font-mono text-[11px] leading-4.5 font-normal max-sm:w-26 max-sm:shrink-0',
                        !isLeft && 'sm:w-32 sm:shrink-0'
                    )}
                >
                    {name}
                </h3>
                <span aria-hidden='true' className='h-px flex-1 bg-foreground/25 max-sm:hidden' />
                <p
                    className={cn(
                        'text-xs leading-[1.45] text-pretty text-muted-foreground sm:absolute sm:top-full sm:w-32',
                        isLeft ? 'sm:left-0' : 'sm:right-0'
                    )}
                >
                    {text}
                </p>
            </div>
        </div>
    )
}

export function EmptyStatesGuide() {
    return (
        <>
            <Section id='when-to-use' title='When to use an empty state'>
                <LoopWhileVisible>
                    <ul className={cn('grid overflow-hidden sm:grid-cols-2', tokens)}>
                        {moments.map(({ title, text, example, drawing }) => (
                            <li
                                className='-mb-px flex items-center gap-4 border-b border-(--color-border-subtle) py-5.5 pr-5 pl-4 sm:odd:border-r'
                                key={title}
                            >
                                <div className='flex h-20 w-26 shrink-0 items-center justify-center [&>*]:shrink-0 [&>*]:scale-75'>
                                    {drawing}
                                </div>
                                <div className='min-w-0'>
                                    <h3 className='text-[13.5px] leading-5 font-medium'>{title}</h3>
                                    <p className='mt-0.5 text-[12.5px] leading-[1.55] text-pretty text-muted-foreground'>
                                        {text}
                                    </p>
                                    <code className={cn('mt-2 block', codeClass)}>
                                        title=<Text>{example}</Text>
                                    </code>
                                </div>
                            </li>
                        ))}
                    </ul>
                </LoopWhileVisible>
            </Section>

            <Section id='anatomy' title='What goes in an empty state block'>
                <LoopWhileVisible
                    className={cn(
                        'group/parts flex flex-col px-6 py-7 text-center max-sm:text-left sm:pb-11 sm:text-left',
                        tokens
                    )}
                >
                    <Part
                        name='illustration'
                        side='left'
                        text={`One of the ${wallEntries.length}, or any React content.`}
                    >
                        <div className='flex justify-center'>
                            <ProjectIllustration className='-mx-9 -my-1' />
                        </div>
                    </Part>
                    <Part
                        className='sm:mt-2'
                        name='title'
                        side='right'
                        text='The only part you must fill in.'
                    >
                        <p className='text-center text-base leading-6 font-medium tracking-[-0.01em]'>
                            No projects to show
                        </p>
                    </Part>
                    <Part
                        className='sm:mt-2'
                        name='description'
                        side='left'
                        text='One sentence on what belongs here.'
                    >
                        <p className='text-center text-[13px] leading-5 text-muted-foreground'>
                            Create a project or start from a template.
                        </p>
                    </Part>
                    <Part
                        className='sm:mt-4'
                        name='actions'
                        side='right'
                        text='Primary and secondary buttons.'
                    >
                        <div className='flex justify-center gap-2 text-xs leading-4.5 font-medium whitespace-nowrap'>
                            <span className='rounded-md bg-foreground px-3 py-1.5 text-background'>
                                New project
                            </span>
                            <span className='rounded-md border border-border px-3 py-1.5'>
                                Explore templates
                            </span>
                        </div>
                    </Part>
                    <Part className='sm:mt-4' name='link' side='left' text='A way to the docs.'>
                        <p className='text-center text-xs leading-5 text-muted-foreground max-sm:mb-4'>
                            Learn more about <span className='text-foreground'>projects</span>
                        </p>
                    </Part>
                </LoopWhileVisible>
            </Section>

            <Section id='install' title='Add the blocks to your React app'>
                <Step
                    text='One command copies all the empty state blocks into your project as source code, so you can change anything. You need React 18 or newer and Tailwind v4.'
                    title='Install with shadcn'
                >
                    <pre className={cn('pk-ink', codeClass)}>
                        <Folder name='components' />
                        <Branch>{'\n└─ '}</Branch>
                        <Folder name='empty-state' />
                        {files.map((file) => (
                            <span key={file}>
                                <Branch>{'\n   ├─ '}</Branch>
                                <Strong>{file}</Strong>
                                <Extension>.tsx</Extension>
                            </span>
                        ))}
                        <Branch>{'\n   └─ '}</Branch>4 more
                    </pre>
                </Step>
                <Step
                    text={
                        <>
                            Colors come from your shadcn variables, in light and dark mode. Pass{' '}
                            <code>colors</code> to change them for one block.
                        </>
                    }
                    title='It uses your theme'
                >
                    <div aria-hidden='true' className='grid grid-cols-3 gap-2'>
                        {themes.map(({ name, surface, ink }) => (
                            <div
                                className='flex h-21 items-center justify-center overflow-hidden rounded-[5px] border border-(--color-border-subtle) bg-(--es-surface) text-(--es-foreground) [--es-background:var(--es-surface)] [--es-border:color-mix(in_srgb,var(--es-foreground)_20%,var(--es-surface))] [--es-muted:color-mix(in_srgb,var(--es-foreground)_60%,var(--es-surface))]'
                                key={name}
                                style={
                                    {
                                        '--es-surface': surface,
                                        '--es-foreground': ink
                                    } as React.CSSProperties
                                }
                            >
                                <RecordIllustration className='shrink-0 scale-60' />
                            </div>
                        ))}
                    </div>
                </Step>
                <Step
                    text='Put your own Button components inside as children. They get the same spacing and entrance as the built-in ones.'
                    title='Use your own buttons'
                >
                    <div className='relative'>
                        <pre className={codeClass}>
                            {'<'}
                            <Strong>EmptyState</Strong>
                            {' title='}
                            <Text>No records yet</Text>
                            {'>\n  <'}
                            <Strong>Button</Strong>
                            {'>Connect source</'}
                            <Strong>Button</Strong>
                            {'>\n</'}
                            <Strong>EmptyState</Strong>
                            {'>'}
                        </pre>
                        <div className='absolute right-0 bottom-0.5'>
                            <CopyButton
                                label='Copy the example with your own button'
                                text={ownButtonExample}
                            />
                        </div>
                    </div>
                </Step>
                <Step
                    text={
                        <>
                            <code>animated</code> plays one entrance when the block appears.{' '}
                            <code>loop</code> keeps the illustration moving after that.
                        </>
                    }
                    title='Motion is off by default'
                >
                    <EntrancePicker />
                </Step>
            </Section>
        </>
    )
}
