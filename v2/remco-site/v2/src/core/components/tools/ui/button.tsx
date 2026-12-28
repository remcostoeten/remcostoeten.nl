import { cloneElement, isValidElement } from 'react'
import type { ButtonHTMLAttributes, ReactElement, Ref } from 'react'

import { cn } from '@/core/utils/cn'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    asChild?: boolean
    tip?: string
    tipAlign?: 'start' | 'end'
    ref?: Ref<HTMLButtonElement>
}

const base =
    'inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border text-xs font-medium outline-none [transition:color_200ms_ease,background-color_200ms_ease,border-color_200ms_ease,scale_160ms_var(--ease-out-quint)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-disabled:cursor-default aria-disabled:opacity-50 [&_svg]:shrink-0'

const variants = {
    default:
        'border-foreground bg-foreground text-background hover:bg-foreground/85 focus-visible:bg-foreground/80',
    outline:
        'border-(--color-border-subtle) bg-(--color-button-bg) text-foreground hover:bg-(--color-button-bg-hover) focus-visible:border-foreground/40 focus-visible:bg-(--color-button-bg-hover)',
    secondary:
        'border-(--color-border-subtle) bg-(--color-button-bg) text-foreground hover:bg-(--color-button-bg-hover) focus-visible:border-foreground/40 focus-visible:bg-(--color-button-bg-hover)',
    ghost: 'border-transparent text-foreground hover:bg-(--color-button-bg-hover) focus-visible:border-(--color-border-subtle) focus-visible:bg-(--color-button-bg-hover)',
    link: 'border-transparent text-foreground underline-offset-4 hover:underline focus-visible:underline'
} as const

const sizes = {
    default: 'h-9 px-3.5',
    sm: 'h-8 px-2.5',
    lg: 'h-10 px-5 text-sm',
    icon: 'size-8'
} as const

export function Button({
    className,
    variant = 'default',
    size = 'default',
    asChild,
    tip,
    tipAlign,
    children,
    ref,
    onClick,
    ...props
}: Props) {
    const classes = cn(base, variants[variant], sizes[size], className)
    if (asChild && isValidElement(children)) {
        const child = children as ReactElement<{ className?: string }>
        return cloneElement(child, { className: cn(classes, child.props.className) })
    }
    return (
        <button
            aria-label={tip}
            className={classes}
            data-tip={tip}
            data-tip-align={tip ? tipAlign : undefined}
            ref={ref}
            type='button'
            {...props}
            onClick={props['aria-disabled'] ? undefined : onClick}
        >
            {children}
        </button>
    )
}
