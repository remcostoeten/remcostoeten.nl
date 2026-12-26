import { stateCount } from '@/core/components/packages/showcases/empty-states/meta'
import { renderComponentOg } from '@/core/components/packages/utils/component-og'

export function GET() {
    return renderComponentOg({
        heading: 'Empty states for React',
        subtitle: `${stateCount} animated React empty state blocks · shadcn & Tailwind v4`,
        footer: 'remcostoeten.com/components/empty-states',
        headingSize: 96
    })
}
