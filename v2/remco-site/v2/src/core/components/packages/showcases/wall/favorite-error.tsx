'use client'

import { useEffect } from 'react'

import { Notifier, notify } from '@remcostoeten/notifier'

type Props = {
    failures: number
}

export function FavoriteError({ failures }: Props) {
    useEffect(() => {
        notify.error('Could not save your favorite')
    }, [failures])

    return <Notifier position='bottom-right' tone='auto' />
}
