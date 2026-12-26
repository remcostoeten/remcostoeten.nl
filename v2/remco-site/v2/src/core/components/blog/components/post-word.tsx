import type { PostWord as Word } from '@/types/semantics'

type Props = {
    entry: Word
}

const LANGUAGE_CODES: Record<string, string> = {
    dutch: 'nl',
    english: 'en',
    frisian: 'fy',
    german: 'de'
}

/**
 * @name PostWord
 * @description Shows the word a post is about as a dictionary entry between double rules: the headword, its pronunciation, a dotted leader to language and word class, and the meaning below.
 * @example <PostWord entry={{ word: 'kiek·je', say: 'ˈkik.jə', kind: 'noun', language: 'Dutch', meaning: 'a quick snapshot' }} />
 */
export function PostWord({ entry }: Props) {
    const lang = LANGUAGE_CODES[entry.language.toLowerCase()]
    const syllables = entry.word.split('·')

    return (
        <div className='relative border-y border-(--color-border-subtle) px-6 pt-[18px] pb-5 before:pointer-events-none before:absolute before:inset-x-0 before:top-[3px] before:h-px before:bg-foreground/6'>
            <div className='flex flex-wrap items-baseline gap-x-3 gap-y-1.5'>
                <span className='inline-flex flex-wrap items-baseline gap-x-3 gap-y-1'>
                    <dfn
                        className='font-reckless text-[21px] leading-[1.15] font-normal tracking-[-0.015em] text-foreground not-italic sm:text-2xl dark:text-[#fff2cc]'
                        lang={lang}
                    >
                        {syllables.map((part, index) => (
                            <span key={`${index}-${part}`}>
                                {index > 0 ? (
                                    <span className='px-[0.5px] text-muted-foreground dark:text-[color-mix(in_oklab,#ffd498_72%,var(--muted-foreground))]'>
                                        ·
                                    </span>
                                ) : null}
                                {part}
                            </span>
                        ))}
                    </dfn>
                    {entry.say ? (
                        <span
                            className='font-mono text-xs leading-none tracking-[0.01em] text-muted-foreground'
                            lang={lang}
                        >
                            <span className='text-muted-foreground/45'>/</span>
                            {entry.say}
                            <span className='text-muted-foreground/45'>/</span>
                        </span>
                    ) : null}
                </span>
                <span
                    aria-hidden='true'
                    className='h-px min-w-4 flex-[1_1_20px] -translate-y-[3px] self-baseline bg-[radial-gradient(circle,color-mix(in_oklab,var(--foreground)_24%,transparent)_0.75px,transparent_0.75px)] bg-size-[6px_1px] bg-left bg-repeat-x dark:bg-[radial-gradient(circle,color-mix(in_oklab,#fff2cc_24%,transparent)_0.75px,transparent_0.75px)]'
                />
                <span className='inline-flex items-baseline gap-2 font-mono text-[10px] leading-[1.4] tracking-[0.14em] whitespace-nowrap uppercase'>
                    <span className='font-medium text-foreground dark:text-[color-mix(in_oklab,#ffd498_68%,var(--muted-foreground))]'>
                        {entry.language}
                    </span>
                    <span aria-hidden='true' className='text-foreground/25'>
                        ·
                    </span>
                    <span className='text-muted-foreground'>{entry.kind}</span>
                </span>
            </div>
            <p className='m-0 mt-2 font-reckless text-[17px] leading-[1.42] font-light tracking-[-0.005em] text-foreground/92 sm:text-[19px]'>
                {entry.meaning}
            </p>
        </div>
    )
}
