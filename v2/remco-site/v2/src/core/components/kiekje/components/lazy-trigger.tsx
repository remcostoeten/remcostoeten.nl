'use client'

import dynamic from 'next/dynamic'

export const LazyKiekjeTrigger = dynamic(() =>
    import('./trigger').then((loaded) => loaded.KiekjeTrigger)
)
