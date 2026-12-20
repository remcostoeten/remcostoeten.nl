import { CartIllustration } from '@/core/components/packages/empty-state/scene-illustrations'
import type { EmptyState } from '@/core/components/packages/empty-state/types'

export const firstEmptyState: EmptyState = {
    name: 'cart',
    title: 'Your cart is empty',
    description: 'Items you add stay here for 30 days.',
    Illustration: CartIllustration
}
