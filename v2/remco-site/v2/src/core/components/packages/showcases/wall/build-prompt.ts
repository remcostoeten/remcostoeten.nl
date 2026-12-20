type Props = {
    task: string
    page: string
    steps: readonly string[]
    language: 'tsx' | 'rust'
    code: string
}

/**
 * @name buildPrompt
 * @description Builds the text a visitor pastes into a coding agent to add one entry of a showcase to their own project.
 * @example
 * const prompt = buildPrompt({ task: "Add the animated Bell icon to this project.", page, steps, language: "tsx", code });
 */
export function buildPrompt({ task, page, steps, language, code }: Props) {
    return [
        task,
        '',
        ...[
            ...steps,
            'Run the type check and the linter of this project, and fix what they report.'
        ].map((step, index) => `${index + 1}. ${step}`),
        '',
        'Example:',
        '',
        `\`\`\`${language}`,
        code,
        '```',
        '',
        `Live preview and docs: ${page}`
    ].join('\n')
}

/**
 * @name shadcnStep
 * @description Prompt step that installs a registry item with the shadcn command.
 * @example
 * const step = shadcnStep(iconInstall(entry), "components/animated-icons");
 */
export function shadcnStep(install: string, folder: string) {
    return `Run \`${install}\`. It copies the source files to ${folder}. If there is no components.json yet, ask me before you set up shadcn.`
}
