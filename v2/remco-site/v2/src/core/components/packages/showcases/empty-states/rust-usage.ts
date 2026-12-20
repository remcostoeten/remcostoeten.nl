import type { DemoAction, DemoEntry, DemoValues } from './entries'
import { actionLabel, parseEntrance } from './usage'

const lineWidth = 51
const docsHost = 'https://example.com'

const illustrationNames: Record<string, string> = {
    organizations: 'Organizations',
    'access-tokens': 'Token',
    activity: 'Activity',
    analytics: 'Chart',
    'api-keys': 'Keyhole',
    backups: 'Backups',
    bookmarks: 'Bookmarks',
    calendar: 'Calendar',
    cart: 'Cart',
    comments: 'Comments',
    credentials: 'KeyCard',
    deployments: 'Terminal',
    domains: 'Domains',
    'file-sources': 'FileSources',
    'encryption-keys': 'KeyMatrix',
    filters: 'Lens',
    inbox: 'Inbox',
    integrations: 'Integrations',
    invoices: 'Invoices',
    mail: 'Envelope',
    members: 'Members',
    messages: 'Tray',
    notifications: 'Chimes',
    offline: 'Offline',
    'order-book': 'OrderBook',
    photos: 'Photos',
    pipeline: 'Pipeline',
    places: 'Places',
    positions: 'Candles',
    projects: 'Projects',
    query: 'Query',
    recordings: 'Recordings',
    records: 'Records',
    releases: 'FlipBoard',
    search: 'Search',
    secrets: 'Lock',
    'ssh-keys': 'KeyRing',
    trash: 'Trash',
    uploads: 'Upload',
    wallet: 'Coins',
    'workspace-search': 'Tiles'
}

const loopNames: Record<string, string> = {
    on: 'Float',
    float: 'Float',
    spread: 'Spread',
    pulse: 'Pulse'
}

function rustNumber(value: string) {
    return value.includes('.') ? value : `${value}.`
}

function importLine(names: readonly string[]) {
    const one = `use gpui_empty_states::{${names.join(', ')}};`
    if (one.length <= lineWidth) return one
    const rows = ['']
    for (const name of names) {
        const last = rows.length - 1
        if (rows[last] && rows[last].length + name.length + 2 > lineWidth - 4) rows.push('')
        const row = rows.length - 1
        rows[row] += `${rows[row] ? ' ' : ''}${name},`
    }
    return `use gpui_empty_states::{\n${rows.map((row) => `    ${row}`).join('\n')}\n};`
}

function newCall(id: string, title: string) {
    const text = JSON.stringify(title)
    const one = `EmptyState::new("${id}", ${text})`
    return one.length <= lineWidth ? one : `EmptyState::new(\n    "${id}",\n    ${text},\n)`
}

function textCall(name: string, value: string) {
    const text = JSON.stringify(value)
    const one = `    .${name}(${text})`
    return one.length <= lineWidth ? one : `    .${name}(\n        ${text},\n    )`
}

export function rustCall(action: DemoAction) {
    return action.call.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`)
}

export function rustLink(href: string) {
    return `${docsHost}${href}`
}

function openUrl(href: string) {
    return `.on_click(|_, _, cx| cx.open_url("${rustLink(href)}"))`
}

/**
 * @name buildRustUsage
 * @description Builds the Rust source for an empty state entry from the
 * values set in the editor, leaving out every builder call that matches the
 * default of the gpui-empty-states crate.
 *
 * @example
 * const code = buildRustUsage(entry, entry.defaults)
 */
export function buildRustUsage(entry: DemoEntry, values: DemoValues) {
    const imports = ['EmptyState', 'Illustration']
    const lines = [newCall(entry.id, values.title)]
    if (values.description.trim()) lines.push(textCall('description', values.description))
    lines.push(`    .illustration(Illustration::${illustrationNames[entry.id]})`)
    if (values.size === 'lg') {
        imports.push('EmptyStateSize')
        lines.push('    .size(EmptyStateSize::Lg)')
    }
    const entrance = parseEntrance(values.animated)
    if (entrance === 'rise') lines.push('    .animated(true)')
    if (entrance === 'fade') {
        imports.push('EmptyStateEntrance')
        lines.push('    .entrance(EmptyStateEntrance::Fade)')
    }
    const loop = loopNames[values.loop]
    if (loop) {
        imports.push('IllustrationLoop')
        lines.push(`    .looping(IllustrationLoop::${loop})`)
        if (values.speed !== '1') lines.push(`    .loop_speed(${rustNumber(values.speed)})`)
    }
    if (values.scale !== '1') lines.push(`    .illustration_scale(${rustNumber(values.scale)})`)
    if (values.showActions) {
        imports.push('EmptyStateAction')
        for (const [index, action] of entry.actions.entries()) {
            lines.push(
                '    .action(',
                `        EmptyStateAction::new("${action.id}", ${JSON.stringify(actionLabel(values, index))})`,
                ...(action.variant === 'secondary' ? ['            .secondary()'] : []),
                `            .on_click(|_, _, _| ${rustCall(action)}()),`,
                '    )'
            )
        }
    }
    if (entry.link && values.showLink) {
        imports.push('EmptyStateLink')
        lines.push(
            '    .link(',
            `        EmptyStateLink::new(${JSON.stringify(`Learn more about ${values.linkTopic}`)})`,
            `            ${openUrl(entry.link.href)},`,
            '    )'
        )
    }
    if (entry.guides && values.showGuides) {
        imports.push('EmptyStateGuide')
        lines.push(
            `    .guides_title("${entry.guides.title}")`,
            '    .guides([',
            ...entry.guides.items.flatMap((guide) => [
                `        EmptyStateGuide::new("${guide.id}", "${guide.label}")`,
                `            ${openUrl(guide.href)},`
            ]),
            '    ])'
        )
    }
    return `${importLine(imports.toSorted())}\n\n${lines.join('\n')}`
}
