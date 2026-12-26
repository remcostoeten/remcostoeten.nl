import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { iconMeta } from '../src/core/components/packages/showcases/animated-icons/meta'

type RegistryFile = {
    path: string
    type: 'registry:component' | 'registry:file'
    target: string
}

type RegistryItem = {
    name: string
    type: 'registry:component'
    title: string
    description: string
    registryDependencies?: string[]
    files: RegistryFile[]
}

const root = fileURLToPath(new URL('..', import.meta.url))
const output = join(root, 'public/r')
const origin = 'https://www.remcostoeten.com'
const source = 'src/core/components/packages'

function registryFile(path: string, target: string): RegistryFile {
    const file = `${source}/${path}`
    if (!existsSync(join(root, file))) throw new Error(`Registry source ${file} does not exist`)
    return {
        path: file,
        type: path.endsWith('.css') ? 'registry:file' : 'registry:component',
        target: `@components/${target}`
    }
}

function itemUrl(name: string) {
    return `${origin}/r/${name}.json`
}

function iconFile(component: string) {
    return component
        .replace(/^Animated|Icon$/g, '')
        .replace(/[a-z0-9][A-Z]/g, (pair) => `${pair[0]}-${pair[1]}`)
        .toLowerCase()
}

const emptyStateFiles = [
    'empty-state.tsx',
    'illustrations.tsx',
    'motion-illustrations.tsx',
    'illustration-motion.ts',
    'scene-illustrations.tsx',
    'scene-motion.ts',
    'trading-illustrations.tsx'
]

const emptyState: RegistryItem = {
    name: 'empty-state',
    type: 'registry:component',
    title: 'Empty State',
    description:
        'One React EmptyState component with illustrations, actions, guides, entrance and loop motion, and pointer tilt or parallax. Styled with Tailwind v4.',
    files: emptyStateFiles.map((file) => registryFile(`empty-state/${file}`, `empty-state/${file}`))
}

const iconBase: RegistryItem = {
    name: 'animated-icon-base',
    type: 'registry:component',
    title: 'Animated Icon Base',
    description:
        'The frame, shared keyframes, hover wiring and playIcon() that every animated icon builds on. Installed with any icon.',
    files: [
        registryFile('animated-icons/icon-frame.tsx', 'animated-icons/icon-frame.tsx'),
        registryFile('animated-icons/animated-icons.css', 'animated-icons/animated-icons.css')
    ]
}

const icons: RegistryItem[] = Object.values(iconMeta)
    .map(({ name, summary, component }): RegistryItem => {
        const file = iconFile(component)
        return {
            name: `animated-icon-${file}`,
            type: 'registry:component',
            title: `${name} Icon`,
            description: `Animated ${name.toLowerCase()} icon. ${summary}.`,
            registryDependencies: [itemUrl(iconBase.name)],
            files: ['tsx', 'css'].map((extension) =>
                registryFile(
                    `animated-icons/icons/${file}.${extension}`,
                    `animated-icons/icons/${file}.${extension}`
                )
            )
        }
    })
    .toSorted((a, b) => (a.name < b.name ? -1 : 1))

const allIcons: RegistryItem = {
    name: 'animated-icons',
    type: 'registry:component',
    title: 'Animated Icons',
    description:
        'Every animated icon at once: React stroke icons whose parts animate with CSS keyframes on hover, focus, a loop or a playIcon() call. No runtime dependencies.',
    registryDependencies: icons.map((icon) => itemUrl(icon.name)),
    files: []
}

const items = [emptyState, iconBase, ...icons, allIcons]

function writeJson(name: string, data: object) {
    writeFileSync(join(output, `${name}.json`), `${JSON.stringify(data, null, '\t')}\n`)
}

writeJson('registry', {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'remcostoeten',
    homepage: origin,
    items
})

for (const item of items) {
    writeJson(item.name, {
        $schema: 'https://ui.shadcn.com/schema/registry-item.json',
        ...item,
        files: item.files.map((file) => ({
            ...file,
            content: readFileSync(join(root, file.path), 'utf8')
        }))
    })
}

console.log(`Wrote ${items.length} registry items to public/r`)
