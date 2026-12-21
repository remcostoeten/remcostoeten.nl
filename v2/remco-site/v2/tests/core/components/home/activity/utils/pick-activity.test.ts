import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pickActivity } from '../../../../../../src/core/components/home/activity/utils/pick-activity'
import type { RepoActivity } from '../../../../../../src/types/semantics'

function commit(repo: string, date: `${number}-${number}-${number}`): RepoActivity {
    return {
        id: `${repo} ${date}`,
        kind: 'commit',
        repo,
        message: 'Fix',
        happenedAt: `${date}T12:00:00Z`,
        url: `https://github.com/remcostoeten/${repo}/commit/${date}`
    }
}

const dora = commit('dora', '2026-12-20')
const olderDora = commit('dora', '2026-12-19')
const skriuw = commit('skriuw', '2026-12-01')
const site = commit('site', '2026-11-20')

test('keeps the newest activity of each repository up to the limit', () => {
    assert.deepEqual(pickActivity([dora, olderDora, skriuw, site], 2), [dora, skriuw])
})
