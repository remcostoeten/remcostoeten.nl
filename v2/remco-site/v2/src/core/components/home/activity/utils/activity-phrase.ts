import type { RepoActivity } from '@/types/semantics'

import { commitPhrase, commitSubject } from './commit-phrase'

const phrases = {
    release: 'Publishing a release of',
    issue: 'Opening an issue in',
    pull: 'Opening a pull request in'
}

/**
 * @name activityPhrase
 * @description Opens a sentence that ends in the repository name. Commits are described by their message, other activity by its kind.
 * @example
 * activityPhrase(activity);
 */
export function activityPhrase({ kind, message }: RepoActivity) {
    return kind === 'commit' ? commitPhrase(message) : phrases[kind]
}

/**
 * @name activitySubject
 * @description Returns the display title of an activity, with the prefixes of a commit or pull request removed.
 * @example
 * activitySubject(activity);
 */
export function activitySubject({ kind, message }: RepoActivity) {
    return kind === 'commit' || kind === 'pull' ? commitSubject(message) : message
}
