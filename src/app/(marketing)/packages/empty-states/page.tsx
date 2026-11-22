import Link from 'next/link'
import { Geist } from 'next/font/google'
import { EmptyStatesShowcase } from '@/components/packages/empty-states/showcase'
import { resourcePage } from '../resource-page'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })

function Showcase() {
	return (
		<>
			<EmptyStatesShowcase />
			<p className="border-t border-border/60 px-4 pt-5 text-sm leading-relaxed text-muted-foreground md:px-5">
				Building a desktop app in Rust? The same empty states exist as a{' '}
				<Link
					href="/packages/gpui-empty-states"
					className="text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
				>
					GPUI empty state crate
				</Link>
				.
			</p>
		</>
	)
}

const { metadata, Page } = resourcePage(
	'empty-states',
	Showcase,
	geist.variable
)

export const instant = true
export { metadata }
export default Page
