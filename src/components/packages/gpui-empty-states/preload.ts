import { cacheLife } from 'next/cache'
import { preloadFile } from '@pierre/diffs/ssr'
import { codeOptions } from './code-options'

/**
 * @name preloadCode
 * @description Highlights a source file on the server and returns the markup
 * for the `prerenderedHTML` prop of `CodeFile`, so the code is in the first
 * HTML response.
 *
 * @example
 * const html = await preloadCode('Cargo.toml', cargoToml)
 */
export async function preloadCode(name: string, contents: string) {
	'use cache'
	cacheLife('max')

	const preloaded = await preloadFile({
		file: { name, contents },
		options: codeOptions('dark')
	})
	return preloaded.prerenderedHTML
}
