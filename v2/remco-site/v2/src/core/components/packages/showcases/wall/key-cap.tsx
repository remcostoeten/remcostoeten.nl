import { cn } from '@/core/utils/cn'

type Props = {
    children: string
    lit?: boolean
}

export function KeyCap({ children, lit = false }: Props) {
    return (
        <kbd
            className={cn(
                'inline-grid h-[18px] min-w-[18px] place-items-center rounded-[3px] px-1 font-mono text-[10px] transition-colors ease-out max-sm:hidden pointer-coarse:hidden',
                lit
                    ? 'bg-foreground/24 text-foreground duration-75'
                    : 'bg-foreground/8 text-muted-foreground duration-500'
            )}
        >
            {children}
        </kbd>
    )
}
