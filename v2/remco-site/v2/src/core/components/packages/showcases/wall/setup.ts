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

function iconSetupPrompt(command: string, entries: readonly { name: string }[]) {
    const catalogue = `${site.url}/r`
    return [
        `Set up the full “${collections['animated-icons']}” collection by Remco Stoeten in this project. Make all ${entries.length} icons available for later use. Do not change existing views.`,
        '',
        '1. Inspect',
        'Find the React web app to use. If several qualify, ask which one. If there is only React Native or no React web app, say so and stop. Check the React version, framework and router, TypeScript or JavaScript, package manager, path aliases, components.json and what is already installed. Keep local edits and avoid duplicates.',
        '',
        '2. Install',
        `With components.json: run \`${command}\` through the project’s package manager and keep existing customized files.`,
        `Without it: ask whether to initialize shadcn or copy the files. To copy, fetch ${catalogue}/animated-icons.json, follow every registryDependencies URL and write each files[].content into an animated-icons folder next to the other components, keeping the layout. The files import each other relatively and need no npm packages.`,
        '',
        '3. Make the animations work here',
        '- The components import plain CSS files. If the framework does not allow that (Next.js Pages Router), tell me and ask how to handle it.',
        '- Hover and focus: call installIconHover() from icon-frame once in client code and put data-icon-trigger on the button or link. From then on every icon also plays when the pointer is on the icon itself; give the ones that should stay still the style pointerEvents: "none".',
        '- Click and loop: call playIcon(svg). Below React 19 a ref on the icon does not reach the svg, so put the ref on the parent and query .animated-icon.',
        '- Some icons take a boolean prop for their state, such as filled, muted or saved. Read the component’s props before using it.',
        '- Add a trigger only where I ask for one. The loading icon spins by itself.',
        '',
        '4. Report',
        'Run the project’s typecheck. Tell me what is installed, where to import it from and anything still missing.',
        '',
        '5. Offer a demo page',
        'Ask: “Demo page with all icons, only the ones you pick, or none?” Wait for my answer. If I want one:',
        '- Add one new page with the existing router. In Vite without a router, add a separate demo.html entry. Add no dependencies.',
        '- Keep it out of production, and tell me which files to delete to remove it.',
        '- Import the installed components. Do not redraw or retype icons.',
        '- Include search, a hover, click and loop switch, size, stroke width and color. Selecting an icon shows its import and JSX with a copy button.',
        '- Follow the project’s styling and theme, keep it keyboard reachable and do not loop when reduced motion is on.',
        '- Open it on the dev server, check that each trigger animates and give me the URL. If you cannot check that, say so.',
        '',
        '6. Integrate',
        `Link to ${catalogue}#animated-icons and suggest a few relevant icons. Ask which icon I want and where it should appear. Wait for my answer before changing an existing view.`,
        '',
        `Collection: ${entries.map((entry) => entry.name).join(', ')}.`,
        `Preview links and descriptions for agents: ${catalogue}/catalogue.json (collection animated-icons).`
    ].join('\n')
}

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
    if (slug === 'animated-icons') return iconSetupPrompt(command, entries)

    const gpui = slug === 'gpui-empty-states'
    const catalogue = `${site.url}/r`
    return [
        `Set up the full “${collections[slug]}” collection by Remco Stoeten in this project. Make all ${entries.length} empty states available for later use. Leave existing views unchanged and skip demo pages.`,
        '',
        'Find the app that uses this framework. If multiple apps qualify, ask which one to use. Check existing dependencies and local components first. Preserve local edits and avoid duplicate installations.',
        gpui
            ? gpuiRequirement
            : 'Inspect package.json, the lockfile and components.json. Use the project’s package manager and configured aliases.',
        gpui
            ? `Run \`${command}\` in the target crate if missing. The crate provides EmptyState and the Illustration variants. No separate asset downloads are needed.`
            : shadcnStep(command, 'components/empty-state'),
        gpui
            ? 'Confirm the dependency is available to the target crate.'
            : 'The components use React 18+ and Tailwind v4. Check compatibility before installing. Locate EmptyState and the illustration modules and check that their theme variables resolve in this app.',
        '',
        `Collection: ${entries.map((entry) => entry.name).join(', ')}.`,
        `Preview links and descriptions for agents: ${catalogue}/catalogue.json (collection ${slug}).`,
        '',
        `Tell me what is installed, where to import it from and anything still missing. Link to ${catalogue}#${slug} and suggest a few relevant choices from the list. Ask which empty state I want and where it should appear. Wait for my answer before integrating it.`
    ].join('\n')
}
