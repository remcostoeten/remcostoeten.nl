import { CopyButton } from '@/core/components/packages/showcases/wall/copy-button'
import { cn } from '@/core/utils/cn'

type Props = {
    title?: string
    text: string
    className?: string
    children: React.ReactNode
}

export const codeClass =
    'px-4 py-3.5 font-mono text-xs leading-5.5 text-[hsl(var(--sh-faint))] transition-colors duration-150 ease-out outline-none [font-variant-ligatures:none] focus-visible:bg-foreground/4'

export function CodeFrame({ title, text, className, children }: Props) {
    return (
        <figure
            className={cn(
                'relative overflow-hidden rounded-[3px] border border-(--color-border-subtle) bg-(--color-project-card-inner)',
                className
            )}
        >
            {title ? (
                <figcaption className='flex items-center justify-between gap-3 border-b border-(--color-border-subtle) px-4 py-2.5 font-mono text-[11px] leading-4 text-muted-foreground'>
                    <span className='truncate'>{title}</span>
                    <CopyButton label={`Copy ${title}`} text={text} />
                </figcaption>
            ) : null}
            {children}
        </figure>
    )
}
