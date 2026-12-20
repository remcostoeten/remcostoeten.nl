import assert from 'node:assert/strict'
import { test } from 'node:test'

import { pickCommits } from '../../../../../../src/core/components/home/activity/utils/pick-commits'
import type { PublicCommit } from '../../../../../../src/types/semantics'

function commit(repo: string, date: PublicCommit['date']): PublicCommit {
    return {
        repo,
        message: 'Fix',
        date,
        committedAt: `${date}T12:00:00Z`,
        url: `https://github.com/remcostoeten/${repo}/commit/${date}`
    }
}

const dora = [
    commit('dora', '2026-12-20'),
    commit('dora', '2026-12-19'),
    commit('dora', '2026-12-18'),
    commit('dora', '2026-12-17')
]
const skriuw = commit('skriuw', '2026-12-01')
const site = commit('site', '2026-11-20')
const old = commit('old', '2026-05-01')

test('caps a repository at two commits', () => {
    assert.deepEqual(pickCommits([...dora, skriuw, site], 4), [dora[0], dora[1], skriuw, site])
})

test('fills a gap with the newest skipped commits before old ones', () => {
    assert.deepEqual(pickCommits([...dora, skriuw, old], 4), [dora[0], dora[1], dora[2], skriuw])
})

test('handles an empty list', () => {
    assert.deepEqual(pickCommits([], 5), [])
})
