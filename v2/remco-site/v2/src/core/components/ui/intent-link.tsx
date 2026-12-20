'use client'

import Link from 'next/link'
import { useState, type ComponentProps } from 'react'

type Props = Omit<ComponentProps<typeof Link>, 'prefetch'>

/**
 * @name IntentLink
 * @description Link that prefetches the shared App Shell by default and upgrades to a per-link prefetch of the full destination on hover, focus or touch.
 * @example <IntentLink href="/blog/use-shortcut-release">Read the post</IntentLink>
 */
export function IntentLink(props: Props) {
    const [active, setActive] = useState(false)

    function activate() {
        setActive(true)
    }

    return (
        <Link
            {...props}
            onFocus={activate}
            onMouseEnter={activate}
            onTouchStart={activate}
            prefetch={active ? true : 'auto'}
        />
    )
}
