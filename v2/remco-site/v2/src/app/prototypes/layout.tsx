import { notFound } from 'next/navigation'

import './prototypes.css'

type Props = {
    children: React.ReactNode
}

export default function PrototypesLayout({ children }: Props) {
    if (process.env.NODE_ENV === 'production' && process.env.SHOW_PROTOTYPES !== '1') notFound()
    return children
}
