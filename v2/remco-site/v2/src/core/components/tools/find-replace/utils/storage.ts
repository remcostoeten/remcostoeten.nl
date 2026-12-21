import { toast } from '@/core/components/tools/ui/toast'

import { DEFAULT_OPTIONS, MAX_SNAPSHOTS, STORAGE_KEY, STORAGE_VERSION } from '../constants'
import type { FindOptions, PersistedState, Workspace } from '../types'

export function createId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID()
    }
    return `id-${Math.random().toString(36).slice(2)}-${Date.now()}`
}

export function createWorkspace(name: string): Workspace {
    const now = Date.now()
    return {
        id: createId(),
        name,
        pinned: false,
        createdAt: now,
        updatedAt: now,
        input: '',
        output: '',
        search: '',
        replace: '',
        options: { ...DEFAULT_OPTIONS },
        snapshots: []
    }
}

export function createInitialState(): PersistedState {
    const workspace: Workspace = {
        id: 'workspace-initial',
        name: 'Workspace 1',
        pinned: false,
        createdAt: 0,
        updatedAt: 0,
        input: '',
        output: '',
        search: '',
        replace: '',
        options: { ...DEFAULT_OPTIONS },
        snapshots: []
    }
    return {
        version: STORAGE_VERSION,
        activeWorkspaceId: workspace.id,
        workspaces: [workspace]
    }
}

function sanitizeOptions(value: unknown): FindOptions {
    const source = (value ?? {}) as Partial<FindOptions>
    return {
        caseSensitive: source.caseSensitive === true,
        wholeWord: source.wholeWord === true,
        regex: source.regex === true,
        multiline: source.multiline === true,
        preserveCase: source.preserveCase === true,
        trimWhitespace: source.trimWhitespace === true,
        extract: source.extract === true
    }
}

function sanitizeWorkspace(value: unknown): Workspace | null {
    if (typeof value !== 'object' || value === null) return null
    const source = value as Partial<Workspace>
    if (typeof source.id !== 'string' || typeof source.name !== 'string') {
        return null
    }
    return {
        id: source.id,
        name: source.name,
        pinned: source.pinned === true,
        createdAt: typeof source.createdAt === 'number' ? source.createdAt : Date.now(),
        updatedAt: typeof source.updatedAt === 'number' ? source.updatedAt : Date.now(),
        input: typeof source.input === 'string' ? source.input : '',
        output: typeof source.output === 'string' ? source.output : '',
        search: typeof source.search === 'string' ? source.search : '',
        replace: typeof source.replace === 'string' ? source.replace : '',
        options: sanitizeOptions(source.options),
        snapshots: Array.isArray(source.snapshots)
            ? source.snapshots
                  .filter(
                      (snapshot) =>
                          typeof snapshot === 'object' &&
                          snapshot !== null &&
                          typeof snapshot.id === 'string' &&
                          typeof snapshot.input === 'string' &&
                          typeof snapshot.output === 'string'
                  )
                  .slice(0, MAX_SNAPSHOTS)
            : []
    }
}

export function sanitizeWorkspaces(value: unknown): Workspace[] {
    if (!Array.isArray(value)) return []
    return value
        .map(sanitizeWorkspace)
        .filter((workspace): workspace is Workspace => workspace !== null)
}

export function loadPersistedState(): PersistedState {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (raw === null) return createInitialState()
        const parsed = JSON.parse(raw) as Partial<PersistedState>
        const workspaces = sanitizeWorkspaces(parsed.workspaces)
        if (workspaces.length === 0) return createInitialState()
        const activeWorkspaceId = workspaces.some(
            (workspace) => workspace.id === parsed.activeWorkspaceId
        )
            ? (parsed.activeWorkspaceId as string)
            : workspaces[0].id
        return { version: STORAGE_VERSION, activeWorkspaceId, workspaces }
    } catch (error) {
        console.warn('Could not restore find & replace state', error)
        return createInitialState()
    }
}

let saveFailed = false

export function savePersistedState(state: PersistedState): void {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        saveFailed = false
    } catch (error) {
        console.warn('Could not persist find & replace state', error)
        if (saveFailed) return
        saveFailed = true
        toast.error('Could not save your work in this browser', {
            description: 'Storage is full. Delete some snapshots or workspaces to keep changes.'
        })
    }
}
