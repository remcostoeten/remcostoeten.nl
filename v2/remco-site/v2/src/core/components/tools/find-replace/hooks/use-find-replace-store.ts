'use client'

import {
    useCallback,
    useDeferredValue,
    useEffect,
    useMemo,
    useReducer,
    useRef,
    useState
} from 'react'

import { toast } from '@/core/components/tools/ui/toast'

import { MAX_SNAPSHOT_CHARS, MAX_SNAPSHOTS, MAX_UNDO_STEPS, MAX_WORKSPACES } from '../constants'
import type {
    FindOptions,
    LiveComputation,
    PersistedState,
    ReplaceMode,
    ReplaceResult,
    Snapshot,
    Workspace
} from '../types'
import { applyReplacement, computeLive } from '../utils/search'
import { createSearchRunner, runOutcomeError } from '../utils/search-runner'
import type { SearchRunner } from '../utils/search-runner'
import {
    createId,
    createInitialState,
    createWorkspace,
    loadPersistedState,
    savePersistedState
} from '../utils/storage'

const LIVE_TIMEOUT_MS = 2000
const ACTION_TIMEOUT_MS = 8000

type LiveState = LiveComputation & {
    text: string
}

const EMPTY_LIVE: LiveState = {
    text: '',
    search: { ok: true, matches: [], truncated: false },
    preview: null
}

type State = {
    hydrated: boolean
    activeWorkspaceId: string
    workspaces: Workspace[]
    undoStack: string[]
    redoStack: string[]
}

type Action =
    | { type: 'hydrate'; state: PersistedState }
    | { type: 'patch-workspace'; patch: Partial<Workspace> }
    | { type: 'set-input'; text: string; pushUndo: boolean }
    | { type: 'undo' }
    | { type: 'redo' }
    | { type: 'create-workspace' }
    | { type: 'rename-workspace'; id: string; name: string }
    | { type: 'duplicate-workspace'; id: string }
    | { type: 'delete-workspace'; id: string }
    | { type: 'switch-workspace'; id: string }
    | { type: 'toggle-pin-workspace'; id: string }
    | { type: 'import-workspaces'; workspaces: Workspace[] }
    | { type: 'add-snapshot'; snapshot: Snapshot }
    | { type: 'patch-snapshot'; id: string; patch: Partial<Snapshot> }
    | { type: 'delete-snapshot'; id: string }
    | { type: 'duplicate-snapshot'; id: string }
    | { type: 'restore-snapshot'; id: string }

function getActive(state: State): Workspace {
    return (
        state.workspaces.find((workspace) => workspace.id === state.activeWorkspaceId) ??
        state.workspaces[0]
    )
}

function patchActive(state: State, patch: Partial<Workspace>): State {
    return {
        ...state,
        workspaces: state.workspaces.map((workspace) =>
            workspace.id === state.activeWorkspaceId
                ? { ...workspace, ...patch, updatedAt: Date.now() }
                : workspace
        )
    }
}

function pushUndoState(state: State, previousInput: string): State {
    return {
        ...state,
        undoStack: [...state.undoStack, previousInput].slice(-MAX_UNDO_STEPS),
        redoStack: []
    }
}

function capSnapshots(snapshots: Snapshot[]): Snapshot[] {
    if (snapshots.length <= MAX_SNAPSHOTS) return snapshots
    const removable = snapshots.findLastIndex((snapshot) => !snapshot.pinned)
    if (removable === -1) return snapshots.slice(0, MAX_SNAPSHOTS)
    return snapshots.filter((_, index) => index !== removable)
}

function nextWorkspaceName(workspaces: Workspace[]): string {
    return `Workspace ${workspaces.length + 1}`
}

function reducer(state: State, action: Action): State {
    const active = getActive(state)

    switch (action.type) {
        case 'hydrate':
            return {
                ...state,
                hydrated: true,
                activeWorkspaceId: action.state.activeWorkspaceId,
                workspaces: action.state.workspaces
            }

        case 'patch-workspace':
            return patchActive(state, action.patch)

        case 'set-input': {
            if (action.text === active.input) return state
            const next = patchActive(state, { input: action.text })
            return action.pushUndo ? pushUndoState(next, active.input) : next
        }

        case 'undo': {
            if (state.undoStack.length === 0) return state
            const previous = state.undoStack[state.undoStack.length - 1]
            const next = patchActive(state, { input: previous })
            return {
                ...next,
                undoStack: state.undoStack.slice(0, -1),
                redoStack: [...state.redoStack, active.input]
            }
        }

        case 'redo': {
            if (state.redoStack.length === 0) return state
            const restored = state.redoStack[state.redoStack.length - 1]
            const next = patchActive(state, { input: restored })
            return {
                ...next,
                undoStack: [...state.undoStack, active.input].slice(-MAX_UNDO_STEPS),
                redoStack: state.redoStack.slice(0, -1)
            }
        }

        case 'create-workspace': {
            if (state.workspaces.length >= MAX_WORKSPACES) return state
            const workspace = createWorkspace(nextWorkspaceName(state.workspaces))
            return {
                ...state,
                workspaces: [...state.workspaces, workspace],
                activeWorkspaceId: workspace.id,
                undoStack: [],
                redoStack: []
            }
        }

        case 'rename-workspace':
            return {
                ...state,
                workspaces: state.workspaces.map((workspace) =>
                    workspace.id === action.id
                        ? {
                              ...workspace,
                              name: action.name,
                              updatedAt: Date.now()
                          }
                        : workspace
                )
            }

        case 'duplicate-workspace': {
            if (state.workspaces.length >= MAX_WORKSPACES) return state
            const source = state.workspaces.find((workspace) => workspace.id === action.id)
            if (!source) return state
            const copy: Workspace = {
                ...source,
                id: createId(),
                name: `${source.name} copy`,
                pinned: false,
                createdAt: Date.now(),
                updatedAt: Date.now(),
                snapshots: source.snapshots.map((snapshot) => ({
                    ...snapshot,
                    id: createId()
                }))
            }
            return {
                ...state,
                workspaces: [...state.workspaces, copy],
                activeWorkspaceId: copy.id,
                undoStack: [],
                redoStack: []
            }
        }

        case 'delete-workspace': {
            const remaining = state.workspaces.filter((workspace) => workspace.id !== action.id)
            if (remaining.length === 0) {
                const initial = createInitialState()
                return {
                    ...state,
                    workspaces: initial.workspaces,
                    activeWorkspaceId: initial.activeWorkspaceId,
                    undoStack: [],
                    redoStack: []
                }
            }
            return {
                ...state,
                workspaces: remaining,
                activeWorkspaceId:
                    state.activeWorkspaceId === action.id
                        ? remaining[0].id
                        : state.activeWorkspaceId,
                undoStack: [],
                redoStack: []
            }
        }

        case 'switch-workspace': {
            if (
                action.id === state.activeWorkspaceId ||
                !state.workspaces.some((workspace) => workspace.id === action.id)
            ) {
                return state
            }
            return {
                ...state,
                activeWorkspaceId: action.id,
                undoStack: [],
                redoStack: []
            }
        }

        case 'toggle-pin-workspace':
            return {
                ...state,
                workspaces: state.workspaces.map((workspace) =>
                    workspace.id === action.id
                        ? { ...workspace, pinned: !workspace.pinned }
                        : workspace
                )
            }

        case 'import-workspaces': {
            if (action.workspaces.length === 0) return state
            const existingIds = new Set(state.workspaces.map((workspace) => workspace.id))
            const imported = action.workspaces.map((workspace) =>
                existingIds.has(workspace.id) ? { ...workspace, id: createId() } : workspace
            )
            const merged = [...state.workspaces, ...imported].slice(0, MAX_WORKSPACES)
            return { ...state, workspaces: merged }
        }

        case 'add-snapshot':
            return patchActive(state, {
                snapshots: capSnapshots([action.snapshot, ...active.snapshots])
            })

        case 'patch-snapshot':
            return patchActive(state, {
                snapshots: active.snapshots.map((snapshot) =>
                    snapshot.id === action.id ? { ...snapshot, ...action.patch } : snapshot
                )
            })

        case 'delete-snapshot':
            return patchActive(state, {
                snapshots: active.snapshots.filter((snapshot) => snapshot.id !== action.id)
            })

        case 'duplicate-snapshot': {
            const source = active.snapshots.find((snapshot) => snapshot.id === action.id)
            if (!source) return state
            const copy: Snapshot = {
                ...source,
                id: createId(),
                label: `${source.label} copy`,
                pinned: false,
                createdAt: Date.now()
            }
            return patchActive(state, {
                snapshots: capSnapshots([copy, ...active.snapshots])
            })
        }

        case 'restore-snapshot': {
            const snapshot = active.snapshots.find((item) => item.id === action.id)
            if (!snapshot) return state
            const next = patchActive(state, {
                input: snapshot.input,
                output: snapshot.output,
                search: snapshot.search,
                replace: snapshot.replace,
                options: { ...snapshot.options }
            })
            return pushUndoState(next, active.input)
        }

        default:
            return state
    }
}

function createEmptyState(): State {
    const initial = createInitialState()
    return {
        hydrated: false,
        activeWorkspaceId: initial.activeWorkspaceId,
        workspaces: initial.workspaces,
        undoStack: [],
        redoStack: []
    }
}

export function useFindReplaceStore() {
    const [state, dispatch] = useReducer(reducer, undefined, createEmptyState)
    const [currentMatchIndex, setCurrentMatchIndex] = useState(0)
    const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        dispatch({ type: 'hydrate', state: loadPersistedState() })
    }, [])

    useEffect(() => {
        if (!state.hydrated) return
        if (saveTimeout.current) clearTimeout(saveTimeout.current)
        const snapshot: PersistedState = {
            version: 1,
            activeWorkspaceId: state.activeWorkspaceId,
            workspaces: state.workspaces
        }
        saveTimeout.current = setTimeout(() => {
            savePersistedState(snapshot)
        }, 300)
        return () => {
            if (saveTimeout.current) clearTimeout(saveTimeout.current)
        }
    }, [state.hydrated, state.activeWorkspaceId, state.workspaces])

    const workspace = getActive(state)
    const workspaceRef = useRef(workspace)
    const liveRunner = useRef<SearchRunner | null>(null)
    const actionRunner = useRef<SearchRunner | null>(null)

    useEffect(() => {
        workspaceRef.current = workspace
    }, [workspace])

    useEffect(() => {
        const live = createSearchRunner(true)
        const action = createSearchRunner(false)
        liveRunner.current = live
        actionRunner.current = action
        return () => {
            live.dispose()
            action.dispose()
            liveRunner.current = null
            actionRunner.current = null
        }
    }, [])

    const deferredInput = useDeferredValue(workspace.input)
    const deferredSearch = useDeferredValue(workspace.search)
    const deferredOptions = useDeferredValue(workspace.options)
    const deferredReplace = useDeferredValue(workspace.replace)
    const inWorker = deferredOptions.regex && deferredSearch !== ''

    const syncLive = useMemo<LiveState | null>(() => {
        if (inWorker) return null
        return {
            text: deferredInput,
            ...computeLive(deferredInput, deferredSearch, deferredReplace, deferredOptions)
        }
    }, [inWorker, deferredInput, deferredSearch, deferredReplace, deferredOptions])

    const [workerLive, setWorkerLive] = useState<LiveState>(EMPTY_LIVE)

    useEffect(() => {
        const runner = liveRunner.current
        if (!inWorker || !runner) return
        let current = true
        const job = {
            kind: 'live' as const,
            text: deferredInput,
            search: deferredSearch,
            replace: deferredReplace,
            options: deferredOptions
        }
        void runner.run(job, LIVE_TIMEOUT_MS).then((outcome) => {
            if (!current || outcome.status === 'cancelled') return
            if (outcome.status === 'done' && outcome.response.kind === 'live') {
                setWorkerLive({ text: job.text, ...outcome.response.live })
                return
            }
            setWorkerLive({
                text: job.text,
                search: {
                    ok: false,
                    error: runOutcomeError(outcome.status === 'done' ? 'failed' : outcome.status)
                },
                preview: null
            })
        })
        return () => {
            current = false
        }
    }, [inWorker, deferredInput, deferredSearch, deferredReplace, deferredOptions])

    const live = syncLive ?? workerLive
    const searchResult = live.search
    const livePreview = live.preview
    const matches = searchResult.ok ? searchResult.matches : []

    useEffect(() => {
        setCurrentMatchIndex((index) =>
            matches.length === 0 ? 0 : Math.min(index, matches.length - 1)
        )
    }, [matches.length])

    const displayedOutput = livePreview !== null ? livePreview.text : workspace.output

    const setSearch = useCallback((search: string) => {
        dispatch({ type: 'patch-workspace', patch: { search } })
        setCurrentMatchIndex(0)
    }, [])

    const setReplace = useCallback((replace: string) => {
        dispatch({ type: 'patch-workspace', patch: { replace } })
    }, [])

    const toggleOption = useCallback(
        (key: keyof FindOptions) => {
            dispatch({
                type: 'patch-workspace',
                patch: {
                    options: {
                        ...workspace.options,
                        [key]: !workspace.options[key]
                    }
                }
            })
            setCurrentMatchIndex(0)
        },
        [workspace.options]
    )

    const setInput = useCallback((text: string) => {
        dispatch({ type: 'set-input', text, pushUndo: false })
    }, [])

    const commitInput = useCallback((text: string) => {
        dispatch({ type: 'set-input', text, pushUndo: true })
    }, [])

    const setOutput = useCallback((output: string) => {
        dispatch({ type: 'patch-workspace', patch: { output } })
    }, [])

    const addSnapshot = useCallback(
        (label: string, output: string, replacementCount: number) => {
            if (workspace.input.length + output.length > MAX_SNAPSHOT_CHARS) {
                toast.info('This text is too large to keep as a snapshot')
                return
            }
            dispatch({
                type: 'add-snapshot',
                snapshot: {
                    id: createId(),
                    label,
                    createdAt: Date.now(),
                    pinned: false,
                    input: workspace.input,
                    output,
                    search: workspace.search,
                    replace: workspace.replace,
                    options: { ...workspace.options },
                    replacementCount
                }
            })
        },
        [workspace]
    )

    const runReplace = useCallback(
        async (mode: ReplaceMode): Promise<ReplaceResult> => {
            const { id, input, search, replace, options } = workspace
            if (!options.regex || search === '') {
                return applyReplacement(input, search, replace, options, mode)
            }
            const runner = actionRunner.current
            if (!runner) return { ok: false, error: runOutcomeError('failed') }
            const outcome = await runner.run(
                { kind: 'replace', text: input, search, replace, options, mode },
                ACTION_TIMEOUT_MS
            )
            if (outcome.status !== 'done' || outcome.response.kind !== 'replace') {
                return {
                    ok: false,
                    error: runOutcomeError(outcome.status === 'done' ? 'failed' : outcome.status)
                }
            }
            const latest = workspaceRef.current
            if (latest.id !== id || latest.input !== input) {
                return { ok: false, error: 'The text changed while replacing. Try again.' }
            }
            return outcome.response.result
        },
        [workspace]
    )

    const replaceAll = useCallback(async () => {
        const result = await runReplace('all')
        if (!result.ok) return result
        dispatch({ type: 'patch-workspace', patch: { output: result.text } })
        addSnapshot(
            `Replace all · ${result.count} change${result.count === 1 ? '' : 's'}`,
            result.text,
            result.count
        )
        return result
    }, [runReplace, addSnapshot])

    const replaceFirst = useCallback(async () => {
        const result = await runReplace('first')
        if (!result.ok) return result
        dispatch({ type: 'patch-workspace', patch: { output: result.text } })
        return result
    }, [runReplace])

    const replaceCurrent = useCallback(async (): Promise<ReplaceResult> => {
        if (matches.length === 0) return { ok: true, text: workspace.input, count: 0 }
        const result = await runReplace({ nth: currentMatchIndex })
        if (!result.ok) return result
        dispatch({ type: 'set-input', text: result.text, pushUndo: true })
        return result
    }, [runReplace, workspace.input, matches.length, currentMatchIndex])

    const replaceAdvanced = useCallback(
        async (mode: ReplaceMode, label: string) => {
            const result = await runReplace(mode)
            if (!result.ok) return result
            dispatch({
                type: 'patch-workspace',
                patch: { output: result.text }
            })
            if (result.count > 0) {
                addSnapshot(
                    `${label} · ${result.count} change${result.count === 1 ? '' : 's'}`,
                    result.text,
                    result.count
                )
            }
            return result
        },
        [runReplace, addSnapshot]
    )

    const nextMatch = useCallback(() => {
        if (matches.length === 0) return
        setCurrentMatchIndex((index) => (index + 1) % matches.length)
    }, [matches.length])

    const previousMatch = useCallback(() => {
        if (matches.length === 0) return
        setCurrentMatchIndex((index) => (index - 1 + matches.length) % matches.length)
    }, [matches.length])

    const createSnapshot = useCallback(
        (label?: string) => {
            addSnapshot(
                label ?? `Snapshot · ${new Date().toLocaleTimeString()}`,
                displayedOutput,
                livePreview?.count ?? 0
            )
        },
        [addSnapshot, displayedOutput, livePreview]
    )

    const swapPanels = useCallback(() => {
        dispatch({ type: 'set-input', text: displayedOutput, pushUndo: true })
        dispatch({
            type: 'patch-workspace',
            patch: { output: workspace.input }
        })
    }, [displayedOutput, workspace.input])

    return {
        hydrated: state.hydrated,
        workspaces: state.workspaces,
        workspace,
        matches,
        matchedInput: live.text,
        searchError: searchResult.ok ? null : searchResult.error,
        matchesTruncated: searchResult.ok ? searchResult.truncated : false,
        currentMatchIndex,
        setCurrentMatchIndex,
        displayedOutput,
        previewCount: livePreview?.count ?? null,
        canUndo: state.undoStack.length > 0,
        canRedo: state.redoStack.length > 0,
        setSearch,
        setReplace,
        toggleOption,
        setInput,
        commitInput,
        setOutput,
        replaceAll,
        replaceFirst,
        replaceCurrent,
        replaceAdvanced,
        nextMatch,
        previousMatch,
        createSnapshot,
        swapPanels,
        undo: useCallback(() => dispatch({ type: 'undo' }), []),
        redo: useCallback(() => dispatch({ type: 'redo' }), []),
        createWorkspace: useCallback(() => dispatch({ type: 'create-workspace' }), []),
        renameWorkspace: useCallback(
            (id: string, name: string) => dispatch({ type: 'rename-workspace', id, name }),
            []
        ),
        duplicateWorkspace: useCallback(
            (id: string) => dispatch({ type: 'duplicate-workspace', id }),
            []
        ),
        deleteWorkspace: useCallback(
            (id: string) => dispatch({ type: 'delete-workspace', id }),
            []
        ),
        switchWorkspace: useCallback(
            (id: string) => dispatch({ type: 'switch-workspace', id }),
            []
        ),
        togglePinWorkspace: useCallback(
            (id: string) => dispatch({ type: 'toggle-pin-workspace', id }),
            []
        ),
        importWorkspaces: useCallback(
            (workspaces: Workspace[]) => dispatch({ type: 'import-workspaces', workspaces }),
            []
        ),
        renameSnapshot: useCallback(
            (id: string, label: string) =>
                dispatch({ type: 'patch-snapshot', id, patch: { label } }),
            []
        ),
        togglePinSnapshot: useCallback(
            (id: string, pinned: boolean) =>
                dispatch({ type: 'patch-snapshot', id, patch: { pinned } }),
            []
        ),
        deleteSnapshot: useCallback((id: string) => dispatch({ type: 'delete-snapshot', id }), []),
        duplicateSnapshot: useCallback(
            (id: string) => dispatch({ type: 'duplicate-snapshot', id }),
            []
        ),
        restoreSnapshot: useCallback((id: string) => dispatch({ type: 'restore-snapshot', id }), [])
    }
}

export type FindReplaceStore = ReturnType<typeof useFindReplaceStore>
