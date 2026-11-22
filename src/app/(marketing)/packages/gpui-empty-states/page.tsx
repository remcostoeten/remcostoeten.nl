import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import {
	gpuiApi,
	gpuiEcosystem,
	gpuiFaq,
	gpuiHighlights,
	gpuiIllustrations,
	gpuiLinks,
	gpuiPage,
	gpuiSteps
} from '@/components/packages/gpui-empty-states/content'
import { preloadCode } from '@/components/packages/gpui-empty-states/preload'
import { GpuiShowcase } from '@/components/packages/gpui-empty-states/showcase'
import { StaticCode } from '@/components/packages/gpui-empty-states/static-code'
import { WasmDemo } from '@/components/packages/gpui-empty-states/wasm-demo'
import {
	buildRust,
	cargoToml,
	codeName,
	defaultGpuiConfig,
	editorInstall,
	fullExample,
	installRoute,
	plainExample,
	themeExample,
	wasmCargo,
	wasmEntry
} from '@/components/packages/gpui-empty-states/states'
import {
	BreadcrumbStructuredData,
	FaqStructuredData,
	PERSON_ID
} from '@/components/seo/structured-data'
import { baseUrl, createPageMetadata } from '@/core/metadata/base'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

export const instant = true

export const metadata: Metadata = createPageMetadata({
	title: gpuiPage.title,
	description: gpuiPage.description,
	keywords: gpuiPage.keywords,
	image: `${baseUrl}${gpuiPage.image}`,
	canonical: gpuiPage.path
})

const section = 'border-b border-border/60 px-4 py-7 md:px-5'
const heading = 'text-lg font-semibold tracking-tight'
const prose = 'mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground'
const inlineCode =
	'rounded-sm border border-border/60 bg-muted/40 px-1 py-px font-mono text-[0.85em] text-foreground/80'
const anchor =
	'text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground'

const sourceCode = {
	'@context': 'https://schema.org',
	'@type': 'SoftwareSourceCode',
	'@id': `${baseUrl}${gpuiPage.path}#software`,
	name: 'gpui-empty-states',
	description: gpuiPage.description,
	url: `${baseUrl}${gpuiPage.path}`,
	programmingLanguage: 'Rust',
	codeRepository: 'https://github.com/remcostoeten/gpui-empty-states',
	sameAs: gpuiLinks.map(link => link.href),
	runtimePlatform: 'GPUI',
	codeSampleType: 'full solution',
	license: 'https://opensource.org/licenses/MIT',
	image: `${baseUrl}${gpuiPage.image}`,
	dateModified: gpuiPage.updatedAt,
	isAccessibleForFree: true,
	about: [
		{ '@type': 'Thing', name: 'GPUI', sameAs: 'https://www.gpui.rs' },
		{
			'@type': 'ComputerLanguage',
			name: 'Rust',
			sameAs: 'https://www.rust-lang.org'
		}
	],
	keywords: gpuiPage.keywords.join(', '),
	author: { '@id': PERSON_ID }
}

export default async function GpuiEmptyStatesPage() {
	const showcaseCode = await preloadCode(
		codeName(defaultGpuiConfig),
		buildRust(defaultGpuiConfig)
	)

	return (
		<article className={geist.variable}>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(sourceCode).replace(/</g, '\\u003c')
				}}
			/>
			<BreadcrumbStructuredData
				items={[
					{ name: 'Packages', url: '/packages' },
					{ name: 'GPUI empty states', url: gpuiPage.path }
				]}
			/>
			<FaqStructuredData items={gpuiFaq} />

			<header className="border-b border-border/60 px-4 pb-7 md:px-5">
				<p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
					Rust crate for GPUI
				</p>
				<h1 className="mt-2 text-xl font-semibold tracking-tight">
					Empty states for GPUI
				</h1>
				<p className="mt-1 font-mono text-xs text-muted-foreground">
					gpui-empty-states
				</p>
				<p className="mt-5 max-w-xl text-base leading-relaxed text-foreground/90">
					An empty state component for{' '}
					<a
						href="https://www.gpui.rs"
						target="_blank"
						rel="noreferrer"
						className={anchor}
					>
						GPUI
					</a>
					, the Rust UI framework behind the Zed editor.
				</p>
				<p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
					One <code className={inlineCode}>EmptyState</code> element
					takes a title, a description, an illustration, action
					buttons, a help link and quick guides. It ships 14 isometric
					illustrations that are recolored from your theme and can
					loop, so a GPUI app has something to show for an empty list,
					a search without results or a lost connection.
				</p>
				<div className="mt-5 flex flex-wrap gap-2">
					{gpuiLinks.map(link => (
						<a
							key={link.href}
							href={link.href}
							target="_blank"
							rel="noreferrer"
							className="inline-flex items-center rounded-md border border-border bg-background px-2.5 py-1.5 text-xs font-medium shadow-sm transition-colors duration-150 ease-out hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
						>
							{link.label}
						</a>
					))}
				</div>
			</header>

			<figure className={section}>
				<video
					className="w-full border border-border/70"
					width={1100}
					height={706}
					autoPlay
					muted
					loop
					playsInline
					preload="metadata"
					poster="/gpui-empty-states/gpui-empty-states-illustrations.webp"
					aria-label="The 14 GPUI empty state illustrations looping in a native GPUI window: records, projects, search, chart, upload, activity, inbox, comments, offline, trash, calendar and three key variants"
				>
					<source
						src="/gpui-empty-states/gpui-empty-states-loop.webm"
						type="video/webm"
					/>
					<source
						src="/gpui-empty-states/gpui-empty-states-loop.mp4"
						type="video/mp4"
					/>
				</video>
				<figcaption className="mt-3 text-xs text-muted-foreground">
					All 14 illustrations with the Float loop, recorded from a
					native GPUI window on Linux.
				</figcaption>
			</figure>

			<section aria-labelledby="preview-heading" className={section}>
				<h2 id="preview-heading" className={heading}>
					Pick a GPUI empty state and copy the Rust
				</h2>
				<p className={`${prose} mb-5`}>
					Choose an illustration, then set the size, the entrance, the
					loop and its speed, the scale and the text. The preview
					shows the empty state, and the code under it is the Rust
					that renders the same thing in a GPUI window.
				</p>
				<GpuiShowcase prerenderedHTML={showcaseCode} />
			</section>

			<section
				id="browser"
				aria-labelledby="browser-heading"
				className={section}
			>
				<h2 id="browser-heading" className={heading}>
					GPUI in the browser with WebAssembly
				</h2>
				<p className={`${prose} mb-4`}>
					GPUI has a web platform. The Rust that draws a native window
					also compiles to WebAssembly and renders on a canvas with
					WebGPU, or WebGL2 where WebGPU is missing. This is the
					editor of the crate built that way. Pick a drawing from the
					contact sheet, set every option in the inspector and copy
					the Rust it writes. The panel under the preview has three
					tabs: Install with the cargo commands from an empty folder
					to a running window, main.rs with the whole program, and
					Snippet with the builder call. Hide folds it away.
				</p>
				<WasmDemo />
				<p className={`${prose} mb-4`}>
					The editor is part of the crate, behind the{' '}
					<code className={inlineCode}>editor</code> feature. Install
					it with cargo and the same window opens on your machine.
				</p>
				<div className="mb-4">
					<StaticCode
						name="Terminal"
						lang="shellscript"
						contents={editorInstall}
					/>
				</div>
				<p className={`${prose} mb-4`}>
					To build your own GPUI app for the browser, make the crate a{' '}
					<code className={inlineCode}>cdylib</code>, depend on{' '}
					<code className={inlineCode}>gpui-pre-platform</code>{' '}
					without its default features on wasm, and start the app from
					a <code className={inlineCode}>wasm_bindgen</code> entry
					point. Build for{' '}
					<code className={inlineCode}>wasm32-unknown-unknown</code>{' '}
					and run <code className={inlineCode}>wasm-bindgen</code> on
					the result.
				</p>
				<div className="space-y-4">
					<StaticCode
						name="Cargo.toml"
						lang="toml"
						contents={wasmCargo}
					/>
					<StaticCode
						name="src/lib.rs"
						lang="rust"
						contents={wasmEntry}
					/>
				</div>
				<p className={prose}>
					A browser build has no system fonts. Load yours with{' '}
					<code className={inlineCode}>
						cx.text_system().add_fonts(..)
					</code>{' '}
					before the first window opens, or text fails to resolve a
					font.
				</p>
			</section>

			<section
				id="features"
				aria-labelledby="features-heading"
				className={section}
			>
				<h2 id="features-heading" className={heading}>
					What the GPUI crate gives you
				</h2>
				<ul className="mt-4 max-w-xl space-y-2 text-sm leading-relaxed text-muted-foreground">
					{gpuiHighlights.map(item => (
						<li key={item} className="flex gap-2">
							<span aria-hidden="true">·</span>
							<span>{item}</span>
						</li>
					))}
				</ul>
				<img
					src="/gpui-empty-states/gpui-empty-state-window.webp"
					width={1575}
					height={1075}
					loading="lazy"
					decoding="async"
					alt="The gpui-empty-states editor in a native GPUI window: a contact sheet of the illustrations, a full-page empty state with its Rust code, and the inspector with layout, entrance, loop, speed, parts and palette"
					className="mt-5 h-auto w-full border border-border/70"
				/>
			</section>

			<section
				id="install"
				aria-labelledby="install-heading"
				className={section}
			>
				<h2 id="install-heading" className={heading}>
					Install the crate
				</h2>
				<p className={`${prose} mb-4`}>
					Add <code className={inlineCode}>gpui-empty-states</code>{' '}
					next to GPUI in{' '}
					<code className={inlineCode}>Cargo.toml</code>. The crate
					depends on <code className={inlineCode}>gpui-pre</code>{' '}
					0.3.10, the GPUI release that{' '}
					<code className={inlineCode}>gpui-kit</code> and{' '}
					<code className={inlineCode}>gpui-component</code> 0.8 use.
				</p>
				<StaticCode
					name="Cargo.toml"
					lang="toml"
					contents={cargoToml}
				/>
				<p className={`${prose} my-4`}>
					Starting from an empty folder, these commands create a
					project with the crate, GPUI and its platform crate. The
					main.rs tab of the editor above holds a complete program for
					the state you picked, so{' '}
					<code className={inlineCode}>cargo run</code> opens a
					window.
				</p>
				<StaticCode
					name="Terminal"
					lang="shellscript"
					contents={installRoute}
				/>
			</section>

			<section
				id="usage"
				aria-labelledby="usage-heading"
				className={section}
			>
				<h2 id="usage-heading" className={heading}>
					How to add an empty state to a GPUI app
				</h2>
				<ol className="mt-4 max-w-xl space-y-2 text-sm leading-relaxed text-muted-foreground">
					{gpuiSteps.map((step, index) => (
						<li key={step} className="flex gap-2">
							<span className="font-mono">{index + 1}.</span>
							<span>{step}</span>
						</li>
					))}
				</ol>
				<p className={`${prose} mb-4`}>
					<code className={inlineCode}>EmptyState</code> implements{' '}
					<code className={inlineCode}>RenderOnce</code>, so you
					return it from <code className={inlineCode}>render</code> or
					pass it to <code className={inlineCode}>.child()</code> like
					a <code className={inlineCode}>div</code>. This view centers
					a full-page empty state with two actions, a link and two
					quick guides.
				</p>
				<StaticCode
					name="src/projects.rs"
					lang="rust"
					contents={fullExample}
				/>
			</section>

			<section
				id="illustrations"
				aria-labelledby="illustrations-heading"
				className={section}
			>
				<h2 id="illustrations-heading" className={heading}>
					14 illustrations for common empty screens
				</h2>
				<p className={prose}>
					Each one is a variant of the{' '}
					<code className={inlineCode}>Illustration</code> enum. They
					are SVG templates compiled into the crate, so there are no
					image files to ship and no{' '}
					<code className={inlineCode}>AssetSource</code> to register.
				</p>
				<dl className="mt-5 divide-y divide-border border-y border-border">
					{gpuiIllustrations.map(([name, use]) => (
						<div
							key={name}
							className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-5"
						>
							<dt className="font-mono text-xs text-foreground">
								Illustration::{name}
							</dt>
							<dd className="text-sm leading-relaxed text-muted-foreground">
								{use}
							</dd>
						</div>
					))}
				</dl>
			</section>

			<section
				id="theming"
				aria-labelledby="theming-heading"
				className={section}
			>
				<h2 id="theming-heading" className={heading}>
					Match your GPUI theme
				</h2>
				<p className={`${prose} mb-4`}>
					Without colors the empty state follows the window appearance
					with a light and a dark palette. Pass your own four colors
					and the text, the buttons and every face of the illustration
					are mixed from them. Set a surface when the empty state sits
					on a card instead of the page.
				</p>
				<StaticCode
					name="src/themed.rs"
					lang="rust"
					contents={themeExample}
				/>
			</section>

			<section
				id="animation"
				aria-labelledby="animation-heading"
				className={section}
			>
				<h2 id="animation-heading" className={heading}>
					Animation in GPUI
				</h2>
				<p className={prose}>
					<code className={inlineCode}>.animated(true)</code> plays an
					entrance once: illustration, text and actions fade and lift
					in 40ms apart.{' '}
					<code className={inlineCode}>
						.entrance(EmptyStateEntrance::Fade)
					</code>{' '}
					fades them in where they stand.{' '}
					<code className={inlineCode}>.looping(..)</code> keeps the
					illustration moving after that, and{' '}
					<code className={inlineCode}>.loop_speed(..)</code> sets how
					fast. Sheets float, chart bars grow from their base and a
					key swings on its ring. Records and Projects move
					differently for <code className={inlineCode}>Float</code>,{' '}
					<code className={inlineCode}>Spread</code> and{' '}
					<code className={inlineCode}>Pulse</code>.
				</p>
				<p className={prose}>
					GPUI snaps images to device pixels, so a looping
					illustration is drawn as a stack of single-color SVG layers
					that move with sub-pixel transforms. The window redraws
					every frame while one is visible. When the system asks for
					reduced motion the illustration stays one static image.
				</p>
			</section>

			<section
				id="plain-gpui"
				aria-labelledby="plain-heading"
				className={section}
			>
				<h2 id="plain-heading" className={heading}>
					An empty state in plain GPUI
				</h2>
				<p className={`${prose} mb-4`}>
					GPUI has no built-in empty state. Without a crate you center
					two lines of text with flex helpers on a{' '}
					<code className={inlineCode}>div</code>, and that is a fine
					start. The illustration, the button states, the entrance and
					the loop are the parts that take the time, and those are
					what <code className={inlineCode}>gpui-empty-states</code>{' '}
					adds.
				</p>
				<StaticCode
					name="src/plain.rs"
					lang="rust"
					contents={plainExample}
				/>
			</section>

			<section id="api" aria-labelledby="api-heading" className={section}>
				<h2 id="api-heading" className={heading}>
					The builder API
				</h2>
				<dl className="mt-5 divide-y divide-border border-y border-border">
					{gpuiApi.map(item => (
						<div
							key={item.name}
							className="grid gap-1 py-3.5 sm:grid-cols-[13rem_1fr] sm:gap-5"
						>
							<dt className="font-mono text-xs text-foreground">
								{item.name}
							</dt>
							<dd className="text-sm leading-relaxed text-muted-foreground">
								{item.description}
							</dd>
						</div>
					))}
				</dl>
			</section>

			<section
				id="ecosystem"
				aria-labelledby="ecosystem-heading"
				className={section}
			>
				<h2 id="ecosystem-heading" className={heading}>
					Where it fits among GPUI components
				</h2>
				<p className={prose}>
					The crate depends on{' '}
					<code className={inlineCode}>gpui-pre</code> 0.3.10, the
					same GPUI release as{' '}
					<code className={inlineCode}>gpui-component</code> 0.8 and{' '}
					<code className={inlineCode}>gpui-kit</code> 0.8, so it
					drops into an app built on either. It runs wherever that
					GPUI release runs: Linux on Wayland and X11, macOS and
					Windows.
				</p>
				<dl className="mt-5 divide-y divide-border border-y border-border">
					{gpuiEcosystem.map(item => (
						<div
							key={item.name}
							className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-5"
						>
							<dt className="font-mono text-xs">
								<a
									href={item.href}
									target="_blank"
									rel="noreferrer"
									className={anchor}
								>
									{item.name}
								</a>
							</dt>
							<dd className="text-sm leading-relaxed text-muted-foreground">
								{item.description}
							</dd>
						</div>
					))}
				</dl>
			</section>

			<section
				id="source"
				aria-labelledby="source-heading"
				className={section}
			>
				<h2 id="source-heading" className={heading}>
					Generated from the React component
				</h2>
				<p className={prose}>
					The illustrations are drawn once, in React. A build script
					renders them in headless Chrome, replaces each color with a
					mix level between foreground and surface, and reads the
					keyframes, durations and delays of every animated element.
					The output is Rust: SVG templates and animation tracks that
					GPUI plays back. The web version is the{' '}
					<a href="/packages/empty-states" className={anchor}>
						React empty state component
					</a>
					, installed with shadcn.
				</p>
			</section>

			<section
				id="faq"
				aria-labelledby="faq-heading"
				className="px-4 py-7 md:px-5"
			>
				<h2 id="faq-heading" className={heading}>
					Questions about GPUI empty states
				</h2>
				<dl className="mt-5 space-y-5">
					{gpuiFaq.map(item => (
						<div key={item.question}>
							<dt className="text-sm font-medium">
								{item.question}
							</dt>
							<dd className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted-foreground">
								{item.answer}
							</dd>
						</div>
					))}
				</dl>
			</section>
		</article>
	)
}
