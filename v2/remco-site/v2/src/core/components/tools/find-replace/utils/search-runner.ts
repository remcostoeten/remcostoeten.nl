import type { SearchJob, SearchReply, SearchResponse } from '../types'

export type RunOutcome =
    | { status: 'done'; response: SearchResponse }
    | { status: 'timeout' }
    | { status: 'failed' }
    | { status: 'cancelled' }

type StopStatus = 'timeout' | 'failed' | 'cancelled'

type Pending = {
    resolve: (outcome: RunOutcome) => void
    timer: ReturnType<typeof setTimeout>
}

export type SearchRunner = {
    run: (job: SearchJob, timeoutMs: number) => Promise<RunOutcome>
    dispose: () => void
}

/**
 * @name createSearchRunner
 * @description Runs regex search and replace jobs in a Web Worker so a slow pattern cannot freeze the tab. A job that runs past its timeout terminates the worker, and the next job starts a fresh one. With `latestOnly`, a new job cancels the jobs still running.
 * @example
 * const runner = createSearchRunner(true)
 * const outcome = await runner.run({ kind: 'live', text, search, replace, options }, 2000)
 * runner.dispose()
 */
export function createSearchRunner(latestOnly: boolean): SearchRunner {
    let worker: Worker | null = null
    let nextId = 0
    const pending = new Map<number, Pending>()

    function stop(status: StopStatus) {
        worker?.terminate()
        worker = null
        pending.forEach((entry) => {
            clearTimeout(entry.timer)
            entry.resolve({ status })
        })
        pending.clear()
    }

    function start(): Worker {
        if (worker) return worker
        const created = new Worker(new URL('./search.worker.ts', import.meta.url), {
            type: 'module'
        })
        created.addEventListener('message', ({ data }: MessageEvent<SearchReply>) => {
            const entry = pending.get(data.id)
            if (!entry) return
            clearTimeout(entry.timer)
            pending.delete(data.id)
            entry.resolve({ status: 'done', response: data.response })
        })
        created.addEventListener('error', () => stop('failed'))
        worker = created
        return created
    }

    function run(job: SearchJob, timeoutMs: number): Promise<RunOutcome> {
        if (latestOnly && pending.size > 0) stop('cancelled')
        return new Promise((resolve) => {
            nextId += 1
            const id = nextId
            const timer = setTimeout(() => stop('timeout'), timeoutMs)
            pending.set(id, { resolve, timer })
            start().postMessage({ id, job })
        })
    }

    return { run, dispose: () => stop('cancelled') }
}

/**
 * @name runOutcomeError
 * @description Turns a search job that did not finish into the message shown to the user.
 * @example runOutcomeError('timeout')
 */
export function runOutcomeError(status: 'timeout' | 'failed' | 'cancelled'): string {
    if (status === 'timeout') return 'This pattern took too long to run. Simplify it and try again.'
    if (status === 'failed') return 'Could not run this pattern.'
    return 'Search was cancelled.'
}
