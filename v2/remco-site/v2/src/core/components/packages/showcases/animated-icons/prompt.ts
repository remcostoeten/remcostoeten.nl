import { buildPrompt, shadcnStep } from '../wall/build-prompt'
import type { IconEntry } from './entries'
import { iconInstall, type IconTrigger, type IconValues } from './usage'

const pageUrl = 'https://www.remcostoeten.com/components/animated-icons'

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
        task: `Add the animated "${entry.name}" icon to this React project.\nMotion: ${entry.summary}\nSelected settings: ${entry.component}, ${values.size}px, stroke width ${values.stroke}, ${values.trigger} trigger.`,
        page: `${pageUrl}?component=${entry.id}`,
        language: 'tsx',
        code,
        steps: [
            'Locate the control this icon belongs to. If several controls fit or the target is unclear, ask which one to update before installing anything.',
            shadcnStep(iconInstall(entry), 'components/animated-icons'),
            'The registry item includes the selected SVG component and shared icon-frame helpers. Use the snippet to adapt the control in place. Replace only its icon. Preserve its label, keyboard behavior, click handler and hit area. Keep the SVG decorative and give an icon-only control an accessible name for its action.',
            triggerSteps[values.trigger],
            ...(entry.state
                ? [
                      `The preview uses \`${entry.state.prop}\` set to ${values.on}. Bind it to the existing ${entry.state.label} state so the icon follows changes made elsewhere in the app.`
                  ]
                : []),
            'Match the import alias of this project. In the Next.js App Router, a file with an effect or a handler needs "use client".',
            'Do not add an animation library. The icon moves with CSS keyframes and takes its color from the text around it.'
        ]
    })
}
