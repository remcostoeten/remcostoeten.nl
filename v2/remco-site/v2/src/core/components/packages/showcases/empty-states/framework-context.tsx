'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import type { Framework } from './framework'

type FrameworkState = {
    framework: Framework
    switched: boolean
    choose: (framework: Framework) => void
}

type Props = {
    children: React.ReactNode
}

const FrameworkContext = createContext<FrameworkState>({
    framework: 'react',
    switched: false,
    choose: () => {}
})

/**
 * @name useFramework
 * @description Returns the framework of the empty states page. It changes on the press of the switch, before the navigation commits.
 * @example
 * const { framework } = useFramework();
 */
export function useFramework() {
    return useContext(FrameworkContext)
}

export function FrameworkProvider({ children }: Props) {
    const current: Framework = useSelectedLayoutSegment() === 'gpui-empty-states' ? 'gpui' : 'react'
    const [chosen, setChosen] = useState<Framework | null>(null)
    const [switched, setSwitched] = useState(false)
    const framework = chosen ?? current

    useEffect(() => setChosen(null), [current])

    const state = useMemo(
        () => ({
            framework,
            switched,
            choose: (next: Framework) => {
                setChosen(next)
                setSwitched(true)
            }
        }),
        [framework, switched]
    )

    return <FrameworkContext value={state}>{children}</FrameworkContext>
}
