'use client'

import Link from 'next/link'

import { cargoToml } from '@/core/components/packages/showcases/gpui/states'

import type { SymbolDoc } from '../wall/hover-card'
import { TermLink } from '../wall/term-link'
import { WallHeader, wallLinkClass } from '../wall/wall-header'
import { wallEntries } from './entries'
import { frameworks, type Framework } from './framework'
import { useFramework } from './framework-context'

type Props = {
    children: React.ReactNode
}

const wordColors: Record<Framework, string> = {
    react: 'text-[hsl(var(--sh-function))]',
    gpui: 'text-[hsl(var(--sh-tag))]'
}

const terms = {
    shadcn: {
        signature: 'import { Button } from "@/components/ui/button"',
        text: 'Ready-made React components that are copied into your project as source code, so you can change them. Its command also installs components from other sites, like this one.'
    },
    gpui: {
        signature: 'extern crate gpui',
        text: 'A UI framework for Rust that draws with the graphics card. Its styling reads like Tailwind.'
    },
    zed: {
        signature: 'zed.dev',
        text: 'A code editor written in Rust. GPUI was made for it and draws its whole interface.'
    },
    crate: {
        signature: cargoToml.match(/^gpui-empty-states = .*$/m)?.[0] ?? 'gpui-empty-states',
        text: 'A Rust package. This one is on crates.io under the MIT license, with the docs on docs.rs.'
    }
} satisfies Record<string, SymbolDoc>

const intros: Record<Framework, React.ReactNode> = {
    react: (
        <>
            <p>
                React empty state components I&apos;ve built to suit any project, with{' '}
                {wallEntries.length}
                &nbsp;animated illustrations for empty lists, searches, inboxes, uploads and more.
            </p>
            <p>
                Install them with one{' '}
                <TermLink doc={terms.shadcn} href='https://ui.shadcn.com'>
                    shadcn
                </TermLink>{' '}
                command, without extra dependencies, or click a state to copy its code. The text,
                illustration, actions, motion and colors are all props.
            </p>
            <p>
                Building a native app in Rust? The same set is available as{' '}
                <Link className={wallLinkClass} href='/components/gpui-empty-states'>
                    GPUI empty states
                </Link>
                .
            </p>
            <p>
                Further down you can read{' '}
                <a className={wallLinkClass} href='#when-to-use'>
                    when to use one
                </a>
                ,{' '}
                <a className={wallLinkClass} href='#anatomy'>
                    what goes in it
                </a>{' '}
                and{' '}
                <a className={wallLinkClass} href='#install'>
                    how to install it
                </a>
                .
            </p>
        </>
    ),
    gpui: (
        <>
            <p>
                Empty state components for{' '}
                <TermLink doc={terms.gpui} href='https://www.gpui.rs'>
                    GPUI
                </TermLink>
                , the Rust framework for native apps by the team of{' '}
                <TermLink doc={terms.zed} href='https://zed.dev'>
                    Zed
                </TermLink>
                . One{' '}
                <TermLink doc={terms.crate} href='https://crates.io/crates/gpui-empty-states'>
                    crate
                </TermLink>{' '}
                with {wallEntries.length}&nbsp;animated illustrations for empty lists, searches,
                inboxes, uploads and more, without image files to ship.
            </p>
            <p>
                Click a state to copy its Rust code. The text, illustration, actions, motion and
                colors are all builder methods.
            </p>
            <p>
                Building for the web? The same set is available as{' '}
                <Link className={wallLinkClass} href='/components/empty-states'>
                    React empty states
                </Link>
                .
            </p>
            <p>
                Further down you can read how to{' '}
                <a className={wallLinkClass} href='#install'>
                    install
                </a>{' '}
                and{' '}
                <a className={wallLinkClass} href='#usage'>
                    use
                </a>{' '}
                it, the{' '}
                <a className={wallLinkClass} href='#api'>
                    API
                </a>{' '}
                and the{' '}
                <a className={wallLinkClass} href='#faq'>
                    FAQ
                </a>
                .
            </p>
        </>
    )
}

export function EmptyStatesHeader({ children }: Props) {
    const { framework, switched } = useFramework()
    const label = frameworks.find(({ id }) => id === framework)?.label ?? ''

    return (
        <WallHeader
            aside={children}
            color={wordColors[framework]}
            framework={label}
            name={framework === 'gpui' ? 'GPUI Empty States' : 'Empty States'}
            switched={switched}
            title='Empty states for'
        >
            {intros[framework]}
        </WallHeader>
    )
}
