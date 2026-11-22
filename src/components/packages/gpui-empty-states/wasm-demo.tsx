'use client'

import { useState } from 'react'

const demoUrl = '/gpui-empty-states/demo/index.html'
const breakout =
	'relative w-full lg:left-1/2 lg:w-[min(1100px,calc(100vw-2rem))] lg:max-w-none lg:-translate-x-1/2'

export function WasmDemo() {
	const [running, setRunning] = useState(false)

	if (running) {
		return (
			<iframe
				src={demoUrl}
				title="The gpui-empty-states editor running as WebAssembly"
				allow="clipboard-write"
				className={`${breakout} block h-[860px] border border-border/70 bg-[#0a0a0a]`}
			/>
		)
	}

	return (
		<button
			type="button"
			onClick={() => setRunning(true)}
			className={`${breakout} group block overflow-hidden border border-border/70 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
		>
			<img
				src="/gpui-empty-states/gpui-empty-state-window.webp"
				width={1575}
				height={1075}
				loading="lazy"
				decoding="async"
				alt="The gpui-empty-states editor: a contact sheet of 14 illustrations, a GPUI empty state with its Rust code, and an inspector with layout, entrance, loop, speed, parts and palette"
				className="h-auto w-full opacity-50 transition-opacity duration-200 ease-out group-hover:opacity-70"
			/>
			<span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
				<span className="rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground shadow-sm transition-transform duration-150 ease-out group-active:scale-[0.97]">
					Open the GPUI editor in your browser
				</span>
				<span className="font-mono text-[11px] text-muted-foreground">
					2.7 MB of WebAssembly, drawn with WebGPU or WebGL2
				</span>
			</span>
		</button>
	)
}
