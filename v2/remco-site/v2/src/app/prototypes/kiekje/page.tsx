import type { Metadata } from 'next'

import Kiekje from '@/core/components/kiekje/components/kiekje'

export const metadata: Metadata = {
    title: 'Kiekje region capture',
    robots: { index: false, follow: false }
}

export default function Page() {
    return <Kiekje />
}
