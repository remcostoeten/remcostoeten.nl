import type { ComponentProps } from 'react'

import type { FooterStage } from '@/core/components/footer/components/footer-stage'

export type Props = Omit<ComponentProps<typeof FooterStage>, 'children'>
