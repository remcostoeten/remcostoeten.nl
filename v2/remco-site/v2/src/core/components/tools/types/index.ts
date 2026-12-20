import type { ComponentType, SVGProps } from 'react'

import type { IsoDate, ToolCategory } from '@/types/semantics'

type ToolIcon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>

export type ToolDefinition = {
    slug: string
    name: string
    description: string
    updatedAt: IsoDate
    category: ToolCategory
    icon: ToolIcon
    keywords: readonly string[]
}
