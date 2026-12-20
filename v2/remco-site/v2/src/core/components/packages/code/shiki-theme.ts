import type { ShikiTransformer, ThemeRegistration } from 'shiki'

import { commandTokens } from './command-tokens'

const colors = {
    plain: 'hsl(var(--sh-faint))',
    comment: 'hsl(var(--sh-comment))',
    string: 'hsl(var(--sh-string))',
    keyword: 'hsl(var(--sh-keyword))',
    number: 'hsl(var(--sh-number))',
    call: 'hsl(var(--sh-function))',
    type: 'hsl(var(--sh-tag))'
}

// Matches a line that is only a package manager command, without quotes, pipes or substitutions.
const installLine = /^(?:npm|npx|pnpm|bun|bunx|yarn|cargo) [^"'`$|&;#<>()]+$/

export const codeTheme: ThemeRegistration = {
    name: 'site-code',
    type: 'dark',
    fg: colors.plain,
    bg: 'transparent',
    settings: [
        { settings: { foreground: colors.plain, background: 'transparent' } },
        {
            scope: [
                'keyword',
                'storage',
                'variable.language',
                'source.shell entity.name.command',
                'source.shell support.function.builtin'
            ],
            settings: { foreground: colors.keyword }
        },
        {
            scope: ['string', 'markup.inline.raw', 'punctuation.definition.string'],
            settings: { foreground: colors.string }
        },
        {
            scope: ['constant.numeric', 'constant.language', 'constant.other.option'],
            settings: { foreground: colors.number }
        },
        {
            scope: [
                'entity.name.function',
                'support.function',
                'entity.other.attribute-name',
                'support.type.property-name',
                'entity.name.tag.yaml'
            ],
            settings: { foreground: colors.call }
        },
        {
            scope: [
                'entity.name.type',
                'entity.name.class',
                'entity.name.namespace',
                'entity.name.tag',
                'support.type',
                'support.class'
            ],
            settings: { foreground: colors.type }
        },
        {
            scope: [
                'keyword.operator',
                'storage.type.function.arrow',
                'punctuation.definition.template-expression',
                'meta.template.expression'
            ],
            settings: { foreground: colors.plain }
        },
        {
            scope: ['keyword.operator.new', 'keyword.operator.expression'],
            settings: { foreground: colors.keyword }
        },
        {
            scope: ['comment', 'punctuation.definition.comment'],
            settings: { foreground: colors.comment, fontStyle: 'italic' }
        }
    ]
}

export const installCommands: ShikiTransformer = {
    name: 'install-commands',
    tokens(lines) {
        if (!['bash', 'shell', 'sh'].includes(this.options.lang)) return
        return lines.map((line) => {
            const command = line.map(({ content }) => content).join('')
            if (!installLine.test(command)) return line
            let offset = line[0]?.offset ?? 0
            return commandTokens(command).map(({ text, kind }) => {
                const token = { content: text, offset, color: colors[kind ?? 'plain'] }
                offset += text.length
                return token
            })
        })
    }
}
