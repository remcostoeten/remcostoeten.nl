import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
    commitPhrase,
    commitSubject
} from '../../../../../../src/core/components/home/activity/utils/commit-phrase'

const phrases: readonly (readonly [string, string])[] = [
    ['', 'Working on'],
    ['.', 'Working on'],
    ['asdf', 'Working on'],
    ['Keep the caret in place', 'Working on'],
    ['constructor: accept a name', 'Working on'],
    ['feat: add sessions', 'Building'],
    ['feat(api)!: drop v1', 'Building'],
    ['FIX : caret jumps', 'Fixing bugs in'],
    ['fix:', 'Fixing bugs in'],
    ['fix(ci): cache bun', 'Working on CI for'],
    ['fix(release): check secrets', 'Fixing bugs in'],
    ['Fixed crash on start', 'Fixing bugs in'],
    ['small fixes', 'Fixing bugs in'],
    ['Sidebar tweaks', 'Polishing'],
    ['Fix typo in hero', 'Fixing typos in'],
    ['Fix pipeline', 'Fixing the build of'],
    ['Resolve merge conflicts with main', 'Resolving conflicts in'],
    ['Added a logo', 'Adding to'],
    ['Removing dead code', 'Trimming'],
    ['Dropped the old route', 'Trimming'],
    ['Set up the cargo project', 'Setting up'],
    ['Updated README.md', 'Writing docs for'],
    ['Fix changelog order, freeze CI lockfile', 'Fixing bugs in'],
    ['Untrack third-party skills', 'Trimming'],
    ['chore: remove dead code', 'Trimming'],
    ['chore: misc', 'Tidying up'],
    ['chore(deps): bump next from 16.4 to 16.5', 'Updating dependencies in'],
    ['Bump next from 16.4.0 to 16.5.1', 'Updating dependencies in'],
    ['Bump version to 1.2.0', 'Publishing a release of'],
    ['chore(release): v0.48.0', 'Publishing a release of'],
    ['v1.2.3', 'Publishing a release of'],
    ['dora 0.44.0: fix scoop cleanup', 'Publishing a release of'],
    ['New version: RemcoStoeten.Skriuw version 0.56.1 (#1)', 'Publishing a release to'],
    ['Merge pull request #8 from remcostoeten/feat/x', 'Merging a pull request in'],
    ["Merge branch 'main' into dev", 'Merging branches in'],
    ['Revert "feat: add sessions"', 'Reverting a change in'],
    ['Revert "Revert "feat: add sessions""', 'Restoring a change in'],
    ['Initial commit', 'Starting'],
    ['wip', 'Tinkering with'],
    ['WIP: sidebar', 'Tinkering with'],
    ['fixup! feat: add sessions', 'Building'],
    ['[ABC-12] Rename the store', 'Reshuffling'],
    ['ABC-12: fix login', 'Fixing bugs in'],
    ['✨ sessions', 'Building'],
    [':bug: caret', 'Fixing bugs in'],
    ['🎨', 'Polishing'],
    ['history: move to a log file', 'Reshuffling']
]

const subjects: readonly (readonly [string, string])[] = [
    ['feat(api): add sessions (#12)', 'Add sessions (#12)'],
    ['chore(release): v0.48.0', 'v0.48.0'],
    ['✨ feat: sessions', 'Sessions'],
    ['Merge pull request #8 from remcostoeten/feat/x', 'Merge feat/x (#8)'],
    ['Revert "feat: add sessions"', 'Revert "Add sessions"'],
    ['fix:', 'fix:'],
    ['', 'No commit message']
]

for (const [message, expected] of phrases) {
    test(`phrase for "${message}"`, () => assert.equal(commitPhrase(message), expected))
}

for (const [message, expected] of subjects) {
    test(`subject for "${message}"`, () => assert.equal(commitSubject(message), expected))
}
