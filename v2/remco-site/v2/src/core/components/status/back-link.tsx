import { IntentLink } from '@/core/components/ui/intent-link'

import { Glyph } from './glyph'

type Props = {
    href: `/${string}`
    label: string
}

export function BackLink({ href, label }: Props) {
    return (
        <IntentLink className='group/back btn h-8 gap-2 rounded-sm px-3' href={href}>
            <Glyph
                className='size-3.5 transition-transform duration-200 ease-(--ease-out-quint) group-hover/back:-translate-x-0.5 group-focus-visible/back:-translate-x-0.5'
                path='M20 12H4m7-7-7 7 7 7'
            />
            {label}
        </IntentLink>
    )
}
