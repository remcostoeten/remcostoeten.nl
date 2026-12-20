import { requirePackage } from '@/core/components/packages/data/packages'
import { EmptyStatesWall } from '@/core/components/packages/showcases/empty-states/empty-states-wall'
import { FrameworkProvider } from '@/core/components/packages/showcases/empty-states/framework-context'

import '@/core/components/packages/styles/packages.css'

type Props = {
    children: React.ReactNode
}

const installs = {
    react: requirePackage('empty-states').install,
    gpui: requirePackage('gpui-empty-states').install
}

export default function EmptyStatesLayout({ children }: Props) {
    return (
        <>
            <div className='[--font-geist:var(--font-figtree)]'>
                <FrameworkProvider>
                    <EmptyStatesWall installs={installs} />
                </FrameworkProvider>
            </div>
            {children}
        </>
    )
}
