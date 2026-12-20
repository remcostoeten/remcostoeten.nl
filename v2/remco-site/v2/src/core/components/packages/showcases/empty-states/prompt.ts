import { buildPrompt, shadcnStep } from '../wall/build-prompt'
import type { DemoEntry } from './entries'
import type { Framework } from './framework'

const siteUrl = 'https://www.remcostoeten.nl/components'

const placeStep =
    'Find the list or page that can be empty and show this there once its data has loaded and there is nothing in it, not while it loads. Ask me if the place is not clear.'

const copyStep = 'Change the title and description so they name what is missing in that place.'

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
            task: `Add the "${entry.name}" empty state to this GPUI app.`,
            page: `${siteUrl}/gpui-empty-states?component=${entry.id}`,
            language: 'rust',
            code,
            steps: [
                'Check the GPUI version in Cargo.toml. The crate needs `gpui-pre` 0.3.10, renamed to `gpui`. If this app uses another version, stop and tell me.',
                `Run \`${install}\`.`,
                placeStep,
                copyStep,
                'Functions called in the example and links to example.com are placeholders. Connect them to the code of this app, or leave them out.'
            ]
        })

    return buildPrompt({
        task: `Add the "${entry.name}" empty state to this React project.`,
        page: `${siteUrl}/empty-states?component=${entry.id}`,
        language: 'tsx',
        code,
        steps: [
            'Check that this project uses React 18 or newer and Tailwind v4. If not, stop and tell me.',
            shadcnStep(install, 'components/empty-state'),
            placeStep,
            copyStep,
            'Handlers and links in the example are placeholders. Connect them to the code of this project, or leave them out.',
            'Match the import alias of this project. Colors come from its shadcn variables, so do not hardcode any.'
        ]
    })
}
