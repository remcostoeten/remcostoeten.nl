import { iconCount } from '@/core/components/packages/showcases/animated-icons/meta'
import { renderComponentOg } from '@/core/components/packages/utils/component-og'

export function GET() {
    return renderComponentOg({
        heading: 'Animated icons for React',
        subtitle: `${iconCount} animated React SVG icons · CSS keyframes & shadcn`,
        footer: 'remcostoeten.com/components/animated-icons'
    })
}
