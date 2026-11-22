import { cacheLife } from 'next/cache'
import pierreDark from '@pierre/theme/pierre-dark'
import pierreLight from '@pierre/theme/pierre-light'
import { createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import rust from 'shiki/langs/rust.mjs'
import shellscript from 'shiki/langs/shellscript.mjs'
import toml from 'shiki/langs/toml.mjs'

type Props = {
	name: string
	lang: 'rust' | 'toml' | 'shellscript'
	contents: string
}

const themes = [pierreLight, pierreDark].map(theme => ({
	name: theme.name,
	type: theme.type,
	colors: { ...theme.colors },
	tokenColors: [...theme.tokenColors]
}))

async function highlight(lang: Props['lang'], contents: string) {
	'use cache'
	cacheLife('max')

	const highlighter = await createHighlighterCore({
		themes,
		langs: [rust, toml, shellscript],
		engine: createJavaScriptRegexEngine()
	})
	const html = highlighter.codeToHtml(contents, {
		lang,
		themes: { light: 'pierre-light', dark: 'pierre-dark' },
		defaultColor: false
	})
	highlighter.dispose()
	return html
}

export async function StaticCode({ name, lang, contents }: Props) {
	return (
		<figure className="overflow-hidden border border-border/70">
			<figcaption className="border-b border-border/70 px-4 py-2.5 font-mono text-[11px] text-muted-foreground">
				{name}
			</figcaption>
			<div
				className="overflow-x-auto font-mono text-xs leading-6 [&_pre]:w-max [&_pre]:min-w-full [&_pre]:bg-(--shiki-light-bg) [&_pre]:p-4 [&_span]:text-(--shiki-light) dark:[&_pre]:bg-(--shiki-dark-bg) dark:[&_span]:text-(--shiki-dark)"
				dangerouslySetInnerHTML={{
					__html: await highlight(lang, contents)
				}}
			/>
		</figure>
	)
}
