export type StateMeta = {
    name: string
    summary: string
}

export const stateMeta = {
    backups: { name: 'Backups', summary: 'Never backed up' },
    bookmarks: { name: 'Bookmarks', summary: 'Nothing saved' },
    cart: { name: 'Cart', summary: 'Nothing in the cart' },
    domains: { name: 'Domains', summary: 'Nothing pointed here' },
    integrations: { name: 'Integrations', summary: 'Nothing connected' },
    invoices: { name: 'Invoices', summary: 'Nothing billed yet' },
    members: { name: 'Members', summary: 'Nobody invited' },
    organizations: { name: 'Organizations', summary: 'A feature to enable' },
    'access-tokens': { name: 'Access tokens', summary: 'Nothing issued yet' },
    activity: { name: 'Activity log', summary: 'Nothing happened yet' },
    analytics: { name: 'Analytics', summary: 'No data to chart' },
    'api-keys': { name: 'API keys', summary: 'Nothing issued yet' },
    'ssh-keys': { name: 'SSH keys', summary: 'Nothing issued yet' },
    'encryption-keys': { name: 'Encryption keys', summary: 'Nothing issued yet' },
    calendar: { name: 'Calendar', summary: 'Nothing scheduled' },
    comments: { name: 'Comments', summary: 'No discussion yet' },
    credentials: { name: 'Credentials', summary: 'Nothing saved yet' },
    deployments: { name: 'Deployments', summary: 'No builds yet' },
    'file-sources': { name: 'File sources', summary: 'Nothing linked yet' },
    filters: { name: 'Filtered list', summary: 'Filters hide everything' },
    inbox: { name: 'Inbox', summary: 'All caught up' },
    mail: { name: 'Mail', summary: 'Everything read' },
    messages: { name: 'Messages', summary: 'No one wrote yet' },
    notifications: { name: 'Notifications', summary: 'Nothing to report' },
    offline: { name: 'Offline', summary: 'Connection lost' },
    photos: { name: 'Photos', summary: 'An empty album' },
    pipeline: { name: 'Pipeline', summary: 'No runs yet' },
    places: { name: 'Places', summary: 'No pins on the map' },
    projects: { name: 'Projects', summary: 'A workspace to start' },
    query: { name: 'Query', summary: 'No rows returned' },
    recordings: { name: 'Recordings', summary: 'Nothing recorded' },
    records: { name: 'Records', summary: 'An empty collection' },
    releases: { name: 'Releases', summary: 'Nothing shipped' },
    search: { name: 'Search results', summary: 'Nothing matched' },
    secrets: { name: 'Secrets', summary: 'Nothing stored yet' },
    trash: { name: 'Trash', summary: 'Nothing deleted' },
    uploads: { name: 'Uploads', summary: 'A place to drop files' },
    'workspace-search': { name: 'Workspace search', summary: 'A query without hits' },
    positions: { name: 'Positions', summary: 'Nothing open' },
    wallet: { name: 'Wallet', summary: 'No funds' },
    'order-book': { name: 'Order book', summary: 'No open orders' }
} as const satisfies Record<string, StateMeta>

export type StateId = keyof typeof stateMeta

export const stateCount = Object.keys(stateMeta).length
