export const frameworks = [
    { id: 'react', label: 'React', href: '/components/empty-states' },
    { id: 'gpui', label: 'GPUI', href: '/components/gpui-empty-states' }
] as const

export type Framework = (typeof frameworks)[number]['id']
