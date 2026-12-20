'use client'

import Image from 'next/image'

import type { Track } from '@/types/semantics'

import { musicFanPlacements } from '../data/intro-data'
import { fanStyle } from '../utils/fan-style'

type Props = {
    tracks: readonly Track[]
}

export function MusicFanCards({ tracks }: Props) {
    return tracks.map((track, index) => (
        <span
            className='fan-card bg-(--color-card-bg)'
            key={track.image + track.name}
            style={fanStyle(musicFanPlacements[index], { width: 64, height: 64 })}
        >
            <Image
                alt=''
                className='size-full object-cover'
                height={64}
                loading='lazy'
                sizes='64px'
                src={track.image}
                width={64}
            />
        </span>
    ))
}
