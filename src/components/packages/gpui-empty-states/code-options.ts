import type { FileOptions } from '@pierre/diffs/react'

export type CodeTheme = 'light' | 'dark'

const light: FileOptions<undefined, undefined> = {
	theme: { dark: 'pierre-dark', light: 'pierre-light' },
	themeType: 'light',
	overflow: 'scroll'
}

const dark: FileOptions<undefined, undefined> = { ...light, themeType: 'dark' }

export function codeOptions(theme: CodeTheme) {
	return theme === 'dark' ? dark : light
}
