import type { SearchReply, SearchRequest, SearchResponse } from '../types'
import { applyReplacement, computeLive } from './search'

function respond({ job }: SearchRequest): SearchResponse {
    if (job.kind === 'live') {
        return { kind: 'live', live: computeLive(job.text, job.search, job.replace, job.options) }
    }
    return {
        kind: 'replace',
        result: applyReplacement(job.text, job.search, job.replace, job.options, job.mode)
    }
}

addEventListener('message', ({ data }: MessageEvent<SearchRequest>) => {
    const reply: SearchReply = { id: data.id, response: respond(data) }
    postMessage(reply)
})
