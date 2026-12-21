import { gpuiVersions } from '@/core/components/packages/showcases/gpui/states'
import { site } from '@/core/configs/site-config'

import { shadcnStep } from './build-prompt'

export const collections = {
    'animated-icons': 'Animated icons for React',
    'empty-states': 'Empty states for React',
    'gpui-empty-states': 'Empty states for GPUI'
}

export type Collection = keyof typeof collections

export const gpuiRequirement = `Inspect the target crate and workspace Cargo.toml. The examples use gpui-empty-states ${gpuiVersions.crate} with gpui-pre pinned to ${gpuiVersions.gpui} under the name gpui. If the project uses an incompatible GPUI version, explain the mismatch before changing dependencies.`

/**
 * @name setupPrompt
 * @description Builds installation instructions for a whole collection from the current showcase entries.
 * @example setupPrompt('animated-icons', command, iconEntries)
 */
export function setupPrompt(
    slug: Collection,
    command: string,
    entries: readonly { name: string }[]
) {
    const icons = slug === 'animated-icons'
    const gpui = slug === 'gpui-empty-states'
    const catalogue = `${site.url}/r`
    return [
        `Set up the full “${collections[slug]}” collection by Remco Stoeten in this project. Make all ${entries.length} ${icons ? 'icons' : 'empty states'} available for later use. Leave existing views unchanged and skip demo pages.`,
        '',
        'Find the app that uses this framework. If multiple apps qualify, ask which one to use. Check existing dependencies and local components first. Preserve local edits and avoid duplicate installations.',
        gpui
            ? gpuiRequirement
            : 'Inspect package.json, the lockfile and components.json. Use the project’s package manager and configured aliases.',
        gpui
            ? `Run \`${command}\` in the target crate if missing. The crate provides EmptyState and the Illustration variants. No separate asset downloads are needed.`
            : shadcnStep(command, icons ? 'components/animated-icons' : 'components/empty-state'),
        gpui
            ? 'Confirm the dependency is available to the target crate.'
            : icons
              ? 'Locate the individual SVG components and the shared icon-frame helpers. Keep hover, click and loop triggers opt-in for each control.'
              : 'The components use React 18+ and Tailwind v4. Check compatibility before installing. Locate EmptyState and the illustration modules and check that their theme variables resolve in this app.',
        '',
        `Collection: ${entries.map((entry) => entry.name).join(', ')}.`,
        `Preview links and descriptions for agents: ${catalogue}/catalogue.json (collection ${slug}).`,
        '',
        `Tell me what is installed, where to import it from and anything still missing. Link to ${catalogue}#${slug} and suggest a few relevant choices from the list. Ask which ${icons ? 'icon' : 'empty state'} I want and where it should appear. Wait for my answer before integrating it.`
    ].join('\n')
}
