import { buildPrompt, shadcnStep } from '../wall/build-prompt'
import type { IconEntry } from './entries'
import { iconInstall, type IconTrigger, type IconValues } from './usage'

const pageUrl = 'https://www.remcostoeten.nl/components/animated-icons'

const triggerSteps: Record<IconTrigger, string> = {
    hover: 'Put `data-icon-trigger` on the button or link around the icon. Call `installIconHover` in one component that stays mounted, such as the layout, so the icon plays on hover and keyboard focus.',
    click: 'Call `playIcon` with the SVG element in the existing click handler.',
    loop: 'Keep the interval in an effect that clears it on unmount, as in the example.'
}

/**
 * @name buildIconPrompt
 * @description Builds the prompt that has a coding agent add one icon with the chosen trigger, size and stroke width.
 * @example
 * const prompt = buildIconPrompt(entry, values, code);
 */
export function buildIconPrompt(entry: IconEntry, values: IconValues, code: string) {
    return buildPrompt({
        task: `Add the animated "${entry.name}" icon to this React project.`,
        page: `${pageUrl}?component=${entry.id}`,
        language: 'tsx',
        code,
        steps: [
            shadcnStep(iconInstall(entry), 'components/animated-icons'),
            'Find where this icon belongs. If an icon with the same meaning is already there, replace it and keep the label, handlers and styling. Ask me if the place is not clear.',
            triggerSteps[values.trigger],
            ...(entry.state
                ? [
                      `The \`${entry.state.prop}\` prop shows the second state of the icon. Set it from the state this project already has.`
                  ]
                : []),
            'Match the import alias of this project. In the Next.js App Router, a file with an effect or a handler needs "use client".',
            'Do not add an animation library. The icon moves with CSS keyframes and takes its color from the text around it.'
        ]
    })
}
