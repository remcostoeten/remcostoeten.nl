'use client'

import { useSyncExternalStore } from 'react'
import { File } from '@pierre/diffs/react'
import { codeOptions, type CodeTheme } from './code-options'

type Props = {
	name: string
	contents: string
	prerenderedHTML?: string
}

function subscribe(notify: () => void) {
	const observer = new MutationObserver(notify)
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['class']
	})
	return () => observer.disconnect()
}

function readTheme(): CodeTheme {
	return document.documentElement.classList.contains('dark')
		? 'dark'
		: 'light'
}

function serverTheme(): CodeTheme {
	return 'dark'
}

export function CodeFile({ name, contents, prerenderedHTML }: Props) {
	const theme = useSyncExternalStore(subscribe, readTheme, serverTheme)

	return (
		<File
			file={{ name, contents }}
			options={codeOptions(theme)}
			prerenderedHTML={prerenderedHTML}
			className="block overflow-hidden border border-border/70"
		/>
	)
}
