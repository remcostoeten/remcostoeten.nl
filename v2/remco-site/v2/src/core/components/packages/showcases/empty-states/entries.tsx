import type { ReactNode } from 'react'

import { BookOpen, FileText, Kanban, LayoutTemplate, Plug, Plus, Timer, Upload } from 'lucide-react'

import {
    ActivityIllustration,
    BuildingIcon,
    CalendarIllustration,
    ChartIllustration,
    CommentsIllustration,
    FolderIcon,
    IconStack,
    InboxIllustration,
    KeyIllustration,
    OfflineIllustration,
    ProjectIllustration,
    RecordIllustration,
    SearchIllustration,
    TrashIllustration,
    UploadIllustration,
    type KeyIllustrationVariant
} from '@/core/components/packages/empty-state/illustrations'
import {
    ChimesIllustration,
    EnvelopeIllustration,
    FlipBoardIllustration,
    KeyCardIllustration,
    LensIllustration,
    LockIllustration,
    PipelineIllustration,
    QueryIllustration,
    TerminalIllustration,
    TilesIllustration,
    TokenIllustration,
    TrayIllustration
} from '@/core/components/packages/empty-state/motion-illustrations'
import {
    BackupsIllustration,
    BookmarksIllustration,
    CartIllustration,
    DomainsIllustration,
    IntegrationsIllustration,
    InvoicesIllustration,
    MembersIllustration,
    PhotosIllustration,
    PlacesIllustration,
    RecordingsIllustration
} from '@/core/components/packages/empty-state/scene-illustrations'
import {
    CandlesIllustration,
    CoinsIllustration,
    OrderBookIllustration
} from '@/core/components/packages/empty-state/trading-illustrations'

export type DemoAction = {
    id: string
    call: string
    variant?: 'primary' | 'secondary'
    icon?: ReactNode
}

type DemoGuide = {
    id: string
    label: string
    href: string
    icon: ReactNode
}

export type DemoValues = {
    title: string
    description: string
    primaryLabel: string
    secondaryLabel: string
    linkTopic: string
    variant: string
    showActions: boolean
    showGuides: boolean
    showLink: boolean
    animated: string
    pointer: string
    loop: string
    size: string
    speed: string
    scale: string
}

export type DemoEntry = {
    id: string
    name: string
    summary: string
    imports: readonly string[]
    source?: 'motion-illustrations' | 'scene-illustrations' | 'trading-illustrations'
    illustration: (variant: string) => ReactNode
    illustrationCode: (variant: string) => string
    size?: 'lg'
    loopKind: 'variant' | 'toggle'
    actions: readonly DemoAction[]
    guides?: { title: string; items: readonly DemoGuide[] }
    link?: { href: string }
    defaults: DemoValues
}

const iconClass = 'size-4'

const baseValues = {
    primaryLabel: '',
    secondaryLabel: '',
    linkTopic: '',
    variant: '',
    showActions: false,
    showGuides: false,
    showLink: false,
    animated: 'off',
    pointer: 'tilt',
    loop: 'on',
    size: 'md',
    speed: '1',
    scale: '1'
} satisfies Partial<DemoValues>

function simple(
    id: string,
    name: string,
    summary: string,
    illustrationName: string,
    illustration: ReactNode,
    action: DemoAction,
    copy: Pick<DemoValues, 'title' | 'description' | 'primaryLabel'>,
    overrides: Partial<DemoValues> = {}
): DemoEntry {
    return {
        id,
        name,
        summary,
        imports: [illustrationName],
        illustration: () => illustration,
        illustrationCode: () => `<${illustrationName} />`,
        loopKind: 'toggle',
        actions: [action],
        defaults: { ...baseValues, ...copy, ...overrides }
    }
}

function animated(...args: Parameters<typeof simple>): DemoEntry {
    return { ...simple(...args), source: 'motion-illustrations' }
}

function scene(...args: Parameters<typeof simple>): DemoEntry {
    return { ...simple(...args), source: 'scene-illustrations' }
}

function trading(...args: Parameters<typeof simple>): DemoEntry {
    return { ...simple(...args), source: 'trading-illustrations' }
}

function keys(
    id: string,
    name: string,
    variant: KeyIllustrationVariant,
    action: DemoAction,
    copy: Pick<DemoValues, 'title' | 'description' | 'primaryLabel'>
): DemoEntry {
    const entry = simple(
        id,
        name,
        'Nothing issued yet',
        'KeyIllustration',
        <KeyIllustration variant={variant} />,
        action,
        copy
    )
    if (variant === 'keyhole') return entry
    return { ...entry, illustrationCode: () => `<KeyIllustration variant="${variant}" />` }
}

export const wallEntries: readonly DemoEntry[] = [
    scene(
        'backups',
        'Backups',
        'Never backed up',
        'BackupsIllustration',
        <BackupsIllustration />,
        { id: 'run', call: 'runBackup' },
        {
            title: 'No backups yet',
            description: 'Run one now, or set a schedule to run them every night.',
            primaryLabel: 'Run a backup'
        }
    ),
    scene(
        'bookmarks',
        'Bookmarks',
        'Nothing saved',
        'BookmarksIllustration',
        <BookmarksIllustration />,
        { id: 'browse', call: 'browsePages' },
        {
            title: 'Nothing saved',
            description: 'Bookmark a page and it waits for you here.',
            primaryLabel: 'Browse pages'
        }
    ),
    scene(
        'cart',
        'Cart',
        'Nothing in the cart',
        'CartIllustration',
        <CartIllustration />,
        { id: 'shop', call: 'continueShopping' },
        {
            title: 'Your cart is empty',
            description: 'Items you add stay here for 30 days.',
            primaryLabel: 'Continue shopping'
        }
    ),
    scene(
        'domains',
        'Domains',
        'Nothing pointed here',
        'DomainsIllustration',
        <DomainsIllustration />,
        { id: 'add', call: 'addDomain' },
        {
            title: 'No domains added',
            description: 'Add a domain you own and point its DNS here.',
            primaryLabel: 'Add domain'
        }
    ),
    scene(
        'integrations',
        'Integrations',
        'Nothing connected',
        'IntegrationsIllustration',
        <IntegrationsIllustration />,
        { id: 'browse', call: 'browseIntegrations' },
        {
            title: 'Nothing connected',
            description: 'Connect a tool to bring its data into this workspace.',
            primaryLabel: 'Browse integrations'
        }
    ),
    scene(
        'invoices',
        'Invoices',
        'Nothing billed yet',
        'InvoicesIllustration',
        <InvoicesIllustration />,
        { id: 'billing', call: 'addBillingDetails' },
        {
            title: 'No invoices yet',
            description: 'Your first invoice appears here after the trial ends.',
            primaryLabel: 'Add billing details'
        }
    ),
    scene(
        'members',
        'Members',
        'Nobody invited',
        'MembersIllustration',
        <MembersIllustration />,
        { id: 'invite', call: 'invitePeople' },
        {
            title: 'No one else here yet',
            description: 'Invite people to work on this project with you.',
            primaryLabel: 'Invite people'
        }
    ),
    {
        id: 'organizations',
        name: 'Organizations',
        summary: 'A feature to enable',
        imports: ['IconStack', 'BuildingIcon'],
        illustration: () => <IconStack icon={<BuildingIcon />} />,
        illustrationCode: () => '<IconStack icon={<BuildingIcon />} />',
        loopKind: 'variant',
        actions: [{ id: 'enable', call: 'enableOrganizations' }],
        link: { href: '/docs/organizations' },
        defaults: {
            ...baseValues,
            title: 'Enable organizations',
            description:
                'Let users create organizations, manage members and control access with roles.',
            primaryLabel: 'Enable organizations',
            linkTopic: 'Organizations',
            showLink: true,
            loop: 'float'
        }
    },
    animated(
        'access-tokens',
        'Access tokens',
        'Nothing issued yet',
        'TokenIllustration',
        <TokenIllustration />,
        { id: 'create', call: 'createToken' },
        {
            title: 'No access tokens yet',
            description: 'Create a token to call the API from your own code.',
            primaryLabel: 'Create token'
        }
    ),
    simple(
        'activity',
        'Activity log',
        'Nothing happened yet',
        'ActivityIllustration',
        <ActivityIllustration />,
        { id: 'refresh', call: 'refresh', variant: 'secondary' },
        {
            title: 'No activity yet',
            description: 'Changes your team makes appear here.',
            primaryLabel: 'Refresh'
        }
    ),
    simple(
        'analytics',
        'Analytics',
        'No data to chart',
        'ChartIllustration',
        <ChartIllustration />,
        { id: 'setup', call: 'openSetupGuide', variant: 'secondary' },
        {
            title: 'No data yet',
            description: 'Charts appear here once the first events arrive.',
            primaryLabel: 'View setup guide'
        }
    ),
    keys(
        'api-keys',
        'API keys',
        'keyhole',
        { id: 'create', call: 'createKey' },
        {
            title: 'No API keys yet',
            description: 'Create a key to authenticate requests to the API.',
            primaryLabel: 'Create key'
        }
    ),
    keys(
        'ssh-keys',
        'SSH keys',
        'ring',
        { id: 'add', call: 'addSshKey' },
        {
            title: 'No SSH keys added',
            description: 'Add a public key to connect from your terminal.',
            primaryLabel: 'Add SSH key'
        }
    ),
    keys(
        'encryption-keys',
        'Encryption keys',
        'matrix',
        { id: 'generate', call: 'generateKey' },
        {
            title: 'No encryption keys',
            description: 'Generate a key to encrypt your stored files.',
            primaryLabel: 'Generate key'
        }
    ),
    simple(
        'calendar',
        'Calendar',
        'Nothing scheduled',
        'CalendarIllustration',
        <CalendarIllustration />,
        { id: 'create', call: 'createEvent' },
        {
            title: 'Nothing scheduled',
            description: 'Events you create or accept appear on your calendar.',
            primaryLabel: 'New event'
        },
        { animated: 'rise' }
    ),
    simple(
        'comments',
        'Comments',
        'No discussion yet',
        'CommentsIllustration',
        <CommentsIllustration />,
        { id: 'comment', call: 'writeComment' },
        {
            title: 'No comments yet',
            description: 'Start the conversation with the first comment.',
            primaryLabel: 'Write a comment'
        }
    ),
    animated(
        'credentials',
        'Credentials',
        'Nothing saved yet',
        'KeyCardIllustration',
        <KeyCardIllustration />,
        { id: 'save', call: 'saveKey' },
        {
            title: 'No credentials saved',
            description: 'Save a key to use it in your scripts and servers.',
            primaryLabel: 'Save key'
        }
    ),
    animated(
        'deployments',
        'Deployments',
        'No builds yet',
        'TerminalIllustration',
        <TerminalIllustration />,
        { id: 'docs', call: 'openDeployGuide', variant: 'secondary' },
        {
            title: 'Nothing deployed yet',
            description: 'Push to main to start the first build. Its logs appear here.',
            primaryLabel: 'Read deploy guide'
        }
    ),
    {
        id: 'file-sources',
        name: 'File sources',
        summary: 'Nothing linked yet',
        imports: ['IconStack', 'FolderIcon'],
        illustration: () => <IconStack icon={<FolderIcon />} />,
        illustrationCode: () => '<IconStack icon={<FolderIcon />} />',
        loopKind: 'variant',
        actions: [{ id: 'link', call: 'linkStorage' }],
        defaults: {
            ...baseValues,
            title: 'No file sources linked',
            description: 'Link cloud storage to start receiving files.',
            primaryLabel: 'Link storage',
            showActions: false,
            loop: 'float'
        }
    },
    animated(
        'filters',
        'Filtered list',
        'Filters hide everything',
        'LensIllustration',
        <LensIllustration />,
        { id: 'clear', call: 'clearFilters', variant: 'secondary' },
        {
            title: 'No items match these filters',
            description: 'Remove a filter to see more items.',
            primaryLabel: 'Clear filters'
        }
    ),
    simple(
        'inbox',
        'Inbox',
        'All caught up',
        'InboxIllustration',
        <InboxIllustration />,
        { id: 'settings', call: 'openSettings', variant: 'secondary' },
        {
            title: "You're all caught up",
            description: 'New items appear here when someone needs your reply.',
            primaryLabel: 'Notification settings'
        }
    ),
    animated(
        'mail',
        'Mail',
        'Everything read',
        'EnvelopeIllustration',
        <EnvelopeIllustration />,
        { id: 'compose', call: 'composeMail' },
        {
            title: 'No unread mail',
            description: 'New mail appears here as it arrives.',
            primaryLabel: 'Write mail'
        }
    ),
    animated(
        'messages',
        'Messages',
        'No one wrote yet',
        'TrayIllustration',
        <TrayIllustration />,
        { id: 'invite', call: 'inviteTeam', variant: 'secondary' },
        {
            title: 'No new messages',
            description: 'Messages from your team appear here.',
            primaryLabel: 'Invite your team'
        }
    ),
    animated(
        'notifications',
        'Notifications',
        'Nothing to report',
        'ChimesIllustration',
        <ChimesIllustration />,
        { id: 'settings', call: 'openSettings', variant: 'secondary' },
        {
            title: 'No new notifications',
            description: 'Mentions, replies and review requests appear here.',
            primaryLabel: 'Notification settings'
        }
    ),
    simple(
        'offline',
        'Offline',
        'Connection lost',
        'OfflineIllustration',
        <OfflineIllustration />,
        { id: 'retry', call: 'retry', variant: 'secondary' },
        {
            title: "You're offline",
            description: "Check your connection. Changes sync when you're back online.",
            primaryLabel: 'Try again'
        }
    ),
    scene(
        'photos',
        'Photos',
        'An empty album',
        'PhotosIllustration',
        <PhotosIllustration />,
        { id: 'add', call: 'addPhotos' },
        {
            title: 'No photos yet',
            description: 'Add photos, or drop them anywhere on this page.',
            primaryLabel: 'Add photos'
        }
    ),
    animated(
        'pipeline',
        'Pipeline',
        'No runs yet',
        'PipelineIllustration',
        <PipelineIllustration />,
        { id: 'run', call: 'runPipeline' },
        {
            title: 'No pipeline runs yet',
            description: 'Push to main, or start the first run yourself.',
            primaryLabel: 'Run pipeline'
        }
    ),
    scene(
        'places',
        'Places',
        'No pins on the map',
        'PlacesIllustration',
        <PlacesIllustration />,
        { id: 'pin', call: 'dropPin' },
        {
            title: 'No places saved',
            description: 'Search for an address, or drop a pin on the map.',
            primaryLabel: 'Drop a pin'
        }
    ),
    {
        id: 'projects',
        name: 'Projects',
        summary: 'A workspace to start',
        imports: ['ProjectIllustration'],
        illustration: () => <ProjectIllustration />,
        illustrationCode: () => '<ProjectIllustration />',
        size: 'lg',
        loopKind: 'variant',
        actions: [
            {
                id: 'new',
                call: 'createProject',
                icon: <Plus className={iconClass} />
            },
            {
                id: 'templates',
                call: 'openTemplates',
                variant: 'secondary',
                icon: <LayoutTemplate className={iconClass} />
            }
        ],
        guides: {
            title: 'Quick starts',
            items: [
                {
                    id: 'board',
                    label: 'Task board',
                    href: '/templates/task-board',
                    icon: <Kanban className={iconClass} />
                },
                {
                    id: 'sprint',
                    label: 'Sprint tracker',
                    href: '/templates/sprint-tracker',
                    icon: <Timer className={iconClass} />
                }
            ]
        },
        defaults: {
            ...baseValues,
            title: 'No projects yet',
            description: 'Create a project or start from a template.',
            primaryLabel: 'New project',
            secondaryLabel: 'Explore templates',
            loop: 'float'
        }
    },
    animated(
        'query',
        'Query',
        'No rows returned',
        'QueryIllustration',
        <QueryIllustration />,
        { id: 'edit', call: 'editQuery', variant: 'secondary' },
        {
            title: 'No rows returned',
            description: 'Check the conditions, or query a longer period.',
            primaryLabel: 'Edit query'
        }
    ),
    scene(
        'recordings',
        'Recordings',
        'Nothing recorded',
        'RecordingsIllustration',
        <RecordingsIllustration />,
        { id: 'record', call: 'startRecording' },
        {
            title: 'No recordings yet',
            description: 'Record a call and its transcript appears here.',
            primaryLabel: 'Start recording'
        }
    ),
    {
        id: 'records',
        name: 'Records',
        summary: 'An empty collection',
        imports: ['RecordIllustration'],
        illustration: () => <RecordIllustration />,
        illustrationCode: () => '<RecordIllustration />',
        size: 'lg',
        loopKind: 'variant',
        actions: [
            {
                id: 'connect',
                call: 'connectSource',
                icon: <Plug className={iconClass} />
            },
            {
                id: 'upload',
                call: 'uploadCsv',
                variant: 'secondary',
                icon: <Upload className={iconClass} />
            }
        ],
        guides: {
            title: 'Quick guides',
            items: [
                {
                    id: 'records',
                    label: 'Usage example',
                    href: '/docs/usage',
                    icon: <BookOpen className={iconClass} />
                },
                {
                    id: 'csv',
                    label: 'Component source',
                    href: '/docs/component',
                    icon: <FileText className={iconClass} />
                }
            ]
        },
        defaults: {
            ...baseValues,
            title: 'No records yet',
            description: 'Connect a source or upload a CSV to add your first records.',
            primaryLabel: 'Connect source',
            secondaryLabel: 'Upload CSV',
            loop: 'float'
        }
    },
    animated(
        'releases',
        'Releases',
        'Nothing shipped',
        'FlipBoardIllustration',
        <FlipBoardIllustration />,
        { id: 'draft', call: 'draftRelease' },
        {
            title: 'No releases yet',
            description: 'Draft a release to publish your first version.',
            primaryLabel: 'Draft release'
        }
    ),
    simple(
        'search',
        'Search results',
        'Nothing matched',
        'SearchIllustration',
        <SearchIllustration />,
        { id: 'clear', call: 'clearSearch', variant: 'secondary' },
        {
            title: 'No results found',
            description: 'Check the spelling, or try another search term.',
            primaryLabel: 'Clear search'
        }
    ),
    animated(
        'secrets',
        'Secrets',
        'Nothing stored yet',
        'LockIllustration',
        <LockIllustration />,
        { id: 'add', call: 'addSecret' },
        {
            title: 'No secrets stored yet',
            description: 'Add a secret to share it with your deployments.',
            primaryLabel: 'Add secret'
        }
    ),
    simple(
        'trash',
        'Trash',
        'Nothing deleted',
        'TrashIllustration',
        <TrashIllustration />,
        { id: 'back', call: 'goBack', variant: 'secondary' },
        {
            title: 'Trash is empty',
            description: 'Deleted items stay here for 30 days.',
            primaryLabel: 'Back to files'
        }
    ),
    simple(
        'uploads',
        'Uploads',
        'A place to drop files',
        'UploadIllustration',
        <UploadIllustration />,
        { id: 'browse', call: 'openFilePicker', variant: 'primary' },
        {
            title: 'No files uploaded',
            description: 'Drop files here or browse to upload.',
            primaryLabel: 'Browse files'
        }
    ),
    animated(
        'workspace-search',
        'Workspace search',
        'A query without hits',
        'TilesIllustration',
        <TilesIllustration />,
        { id: 'all', call: 'searchEverywhere', variant: 'secondary' },
        {
            title: 'No results for “q3 plan”',
            description: 'This workspace has no match. Search the other ones too.',
            primaryLabel: 'Search all workspaces'
        }
    ),
    trading(
        'positions',
        'Positions',
        'Nothing open',
        'CandlesIllustration',
        <CandlesIllustration />,
        { id: 'open', call: 'openPosition' },
        {
            title: 'No open positions',
            description: 'Open a long or a short and it shows up here.',
            primaryLabel: 'Open a position'
        }
    ),
    trading(
        'wallet',
        'Wallet',
        'No funds',
        'CoinsIllustration',
        <CoinsIllustration />,
        { id: 'deposit', call: 'depositFunds' },
        {
            title: 'No funds in this wallet',
            description: 'Deposit paper money to place your first trade.',
            primaryLabel: 'Deposit funds'
        }
    ),
    trading(
        'order-book',
        'Order book',
        'No open orders',
        'OrderBookIllustration',
        <OrderBookIllustration />,
        { id: 'order', call: 'placeOrder' },
        {
            title: 'No open orders',
            description: 'A limit order waits here until the price reaches it.',
            primaryLabel: 'Place a limit order'
        }
    )
]
