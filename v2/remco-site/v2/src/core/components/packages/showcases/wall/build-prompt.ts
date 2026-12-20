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
        'This selection comes from Remco Stoeten’s component catalogue. Work in the existing app. Inspect its dependencies, aliases and nearby components first. Reuse any previous setup and preserve local edits. Implement only this selection. Skip demo pages.',
        '',
        ...steps.map((step, index) => `${index + 1}. ${step}`),
        '',
        'Use this snippet as the reference for the selected settings. Adapt the surrounding code to the existing view.',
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
    return `Check components.json for the configured aliases. If shadcn is missing, ask before initializing it. For missing files, use \`${install}\`. It copies the source files to ${folder}. Use the project’s package manager and keep existing customized files.`
}
