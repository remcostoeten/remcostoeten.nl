'use client'

import { useRef } from 'react'

import { cn } from '@/core/utils/cn'

import { HEIGHT, WIDTH } from '../../data/portrait-scene'
import { usePlate } from '../../hooks/use-plate'

import '../../styles/portrait.css'

const subjects = {
    skriuw: {
        load: () => import('../../utils/plate/subjects/skriuw'),
        label: 'An engraved gold fountain pen nib writing on an open notebook. Every finished line is saved as a commit in the Git history on the left page. Press Enter to save the line now.'
    },
    dora: {
        load: () => import('../../utils/plate/subjects/dora'),
        label: 'An engraved stack of database disks with twelve engines circling it: PostgreSQL, MySQL, MariaDB, CockroachDB, SQL Server, SQLite, libSQL, Cloudflare D1, DuckDB, Redis, Valkey and files. Queries travel from each engine into the stack. Press Enter to send one.'
    },
    spoar: {
        load: () => import('../../utils/plate/subjects/spoar'),
        label: 'An engraved railway track running to a sunset over hills, with a line chart of daily visitors in the sky. Pageviews travel up the rails and lift the newest day. Press Enter to send a burst.'
    },
    kiekje: {
        load: () => import('../../utils/plate/subjects/kiekje'),
        label: 'An engraved camera whose lens aperture breathes. The shutter fires, the flash goes off and a region selection freezes around the camera. Press Enter to take the shot.'
    },
    kuizer: {
        load: () => import('../../utils/plate/subjects/kuizer'),
        label: 'An engraved pile of build folders under a crescent moon. Folders like node_modules and target lift off, get checked twice and dissolve into the moon. Press Enter to sweep a few more.'
    },
    packages: {
        load: () => import('../../utils/plate/subjects/packages'),
        label: 'Four engraved crates, one for each package: spoar, auth-drawer, use-shortcut and notifier. They open one after another. Press Enter to open the next one.'
    }
} as const

export type PlateSubject = keyof typeof subjects

type Props = {
    subject: PlateSubject
}

/**
 * @name PlateHero
 * @description Header art for a project post or the packages page: an engraved, animated plate of its subject. A click or Enter runs the plate's action.
 * @example <PlateHero subject='kiekje' />
 */
export function PlateHero({ subject }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    const ready = usePlate(ref, subjects[subject].load)

    return (
        <canvas
            aria-label={subjects[subject].label}
            className={cn(
                'portrait-art plate-art absolute top-0 left-1/2 block h-auto w-full max-w-none min-w-[536px] -translate-x-1/2 cursor-pointer touch-pan-y touch-pinch-zoom font-mono outline-none select-none',
                'transition-opacity duration-700 ease-out',
                ready ? 'opacity-100' : 'opacity-0'
            )}
            height={HEIGHT}
            ref={ref}
            role='button'
            tabIndex={0}
            width={WIDTH}
        />
    )
}
