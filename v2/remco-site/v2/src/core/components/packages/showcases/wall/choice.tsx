import { cn } from '@/core/utils/cn'

type Props = {
    label: string
    options: readonly string[]
    value: string
    onChange: (value: string) => void
}

export const toggleOptions = ['off', 'on'] as const

export const rowClass = 'grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-4'

export const editorClass =
    'grid gap-y-2 border-t border-(--color-border-subtle) px-6 py-5 font-mono text-[11px] transition-opacity duration-150 ease-out starting:opacity-0'

/**
 * @name Choice
 * @description Row of the prop editor with a label and one button per option.
 * @example
 * <Choice label="Size" onChange={setSize} options={["16", "24"]} value={size} />
 */
export function Choice({ label, options, value, onChange }: Props) {
    return (
        <div aria-label={label} className={rowClass} role='group'>
            <span className='text-muted-foreground'>{label}</span>
            <div className='-ml-2 flex flex-wrap pointer-coarse:-ml-3'>
                {options.map((option) => (
                    <button
                        aria-pressed={option === value}
                        className={cn(
                            'h-7 cursor-pointer rounded-sm px-2 transition-colors duration-150 ease-out outline-none pointer-coarse:h-9 pointer-coarse:px-3',
                            option === value
                                ? 'bg-foreground/8 text-foreground focus-visible:bg-foreground/14'
                                : 'text-muted-foreground hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground'
                        )}
                        key={option}
                        onClick={() => onChange(option)}
                        type='button'
                    >
                        {option}
                    </button>
                ))}
            </div>
        </div>
    )
}
