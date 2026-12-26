import { buildPrompt, shadcnStep } from '../wall/build-prompt'
import { gpuiRequirement } from '../wall/setup'
import type { DemoEntry } from './entries'
import type { Framework } from './framework'

const siteUrl = 'https://www.remcostoeten.com/components'

const targetStep =
    'Find the existing view that matches this example and trace how it decides what to render. If the target is unclear, ask which view to update before installing anything.'

const integrationSteps = [
    'Use the illustration, size and motion settings from the snippet. Fit it into the existing content area and keep the surrounding controls in place.',
    'Identify the condition this illustration represents. Distinguish a first visit from a filtered list with no matches. Keep active filters and search controls available so users can change them.',
    'Keep any custom wording from the snippet. Replace sample copy with the terms used in this view. Explain what happened and what the user can do next.',
    'Wire enabled actions and links to existing handlers and routes. Omit any that have no real destination. If the snippet has no actions, leave them out.',
    'Show this state only while its condition holds. Keep loading, error and populated views intact unless one of them is the selected state.'
]

/**
 * @name buildStatePrompt
 * @description Builds the prompt that has a coding agent add one empty state, for React or for GPUI.
 * @example
 * const prompt = buildStatePrompt("react", entry, install, code);
 */
export function buildStatePrompt(
    framework: Framework,
    entry: DemoEntry,
    install: string,
    code: string
) {
    if (framework === 'gpui')
        return buildPrompt({
            task: `Add the "${entry.name}" empty state to this GPUI app.\nUse case: ${entry.summary}`,
            page: `${siteUrl}/gpui-empty-states?component=${entry.id}`,
            language: 'rust',
            code,
            steps: [
                targetStep,
                gpuiRequirement,
                `The crate contains the full illustration set. If missing, run \`${install}\`.`,
                'Return the Rust element from the existing view’s render branch. Replace sample on_click callbacks with the app’s actions or view listeners and replace example.com links with real destinations.',
                ...integrationSteps
            ]
        })

    return buildPrompt({
        task: `Add the "${entry.name}" empty state to this React project.\nUse case: ${entry.summary}`,
        page: `${siteUrl}/empty-states?component=${entry.id}`,
        language: 'tsx',
        code,
        steps: [
            targetStep,
            'Check that this project uses React 18 or newer and Tailwind v4. If not, stop and tell me.',
            'The registry installs the shared EmptyState component and all illustration modules. Render only the selected illustration.',
            shadcnStep(install, 'components/empty-state'),
            'Render EmptyState in the existing React component using its data and status flags. For an empty list, wait for a successful response before checking the item count.',
            ...integrationSteps,
            'Match the import alias of this project. Colors come from its shadcn variables, so do not hardcode any.'
        ]
    })
}
