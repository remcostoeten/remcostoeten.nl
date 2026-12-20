const fallback = 'Working on'
const dependencies = 'Updating dependencies in'
const docs = 'Writing docs for'
const release = 'Publishing a release of'
const pipeline = 'Working on CI for'

const actions: Record<string, string> = {
    'Fixing bugs in': 'fix hotfix bugfix patch repair correct resolve prevent avoid unbreak',
    'Adding to': 'add create introduce implement include',
    Building: 'feat feature build ship',
    Extending: 'support extend enable allow expand',
    Refactoring:
        'refactor simplify restructure extract split fold inline cut dedupe deduplicate decouple modularize share generalize',
    Reshuffling: 'move rename relocate reorganize reorganise reorder rearrange',
    Trimming: 'remove delete drop prune strip untrack',
    'Tidying up': 'clean cleanup tidy format lint streamline ignore chore',
    'Writing docs for': 'document docs doc readme describe explain comment clarify',
    'Speeding up': 'perf speed optimize optimise cache preload parallelize parallelise',
    Improving: 'improve enhance strengthen improvement',
    Polishing: 'polish style tweak refine restyle adjust align',
    Redesigning: 'redesign revamp overhaul',
    Reworking: 'rework replace swap',
    Rewriting: 'rewrite',
    Migrating: 'migrate port convert',
    Testing: 'test cover',
    Benchmarking: 'benchmark bench measure profile calibrate',
    Updating: 'update upgrade refresh bump modernize modernise',
    'Setting up': 'setup configure install scaffold bootstrap init initialize initialise',
    Deploying: 'deploy redeploy',
    Publishing: 'publish release',
    Hardening: 'harden secure guard validate sanitize sanitise protect refuse security',
    Debugging: 'debug log trace investigate diagnose',
    'Wiring up': 'wire connect hook integrate link',
    Syncing: 'sync synchronize synchronise',
    Translating: 'translate localize localise',
    Animating: 'animate',
    'Experimenting with': 'experiment try prototype explore spike',
    'Finishing work on': 'finish complete finalize finalise',
    'Merging work in': 'merge',
    'Rebasing work in': 'rebase',
    'Reverting a change in': 'revert undo rollback',
    'Restoring a change in': 'reapply reland',
    'Restoring parts of': 'restore',
    [dependencies]: 'vendor',
    'Tinkering with': 'wip tmp temp checkpoint stuff'
}

const typePhrases: Record<string, string> = {
    feat: 'Building',
    feature: 'Building',
    fix: 'Fixing bugs in',
    bug: 'Fixing bugs in',
    bugfix: 'Fixing bugs in',
    hotfix: 'Fixing bugs in',
    docs: docs,
    doc: docs,
    perf: 'Speeding up',
    refactor: 'Refactoring',
    test: 'Testing',
    tests: 'Testing',
    style: 'Polishing',
    ui: 'Polishing',
    ux: 'Polishing',
    design: 'Polishing',
    ci: pipeline,
    build: 'Working on the build of',
    deps: dependencies,
    security: 'Hardening',
    sec: 'Hardening',
    i18n: 'Translating',
    l10n: 'Translating',
    a11y: 'Improving accessibility in',
    revert: 'Reverting a change in',
    release,
    merge: 'Merging work in',
    wip: 'Tinkering with',
    chore: 'Tidying up',
    misc: 'Tidying up'
}

const scopePhrases: Record<string, string> = {
    ci: pipeline,
    deps: dependencies,
    'deps-dev': dependencies,
    security: 'Hardening',
    a11y: 'Improving accessibility in',
    i18n: 'Translating'
}

const emojiPhrases: readonly (readonly [RegExp, string])[] = [
    [/^(🐛|🚑|🩹|:bug:|:ambulance:|:adhesive_bandage:)/u, 'Fixing bugs in'],
    [/^(✨|:sparkles:)/u, 'Building'],
    [/^(📝|📚|:memo:|:books:)/u, docs],
    [/^(♻|:recycle:)/u, 'Refactoring'],
    [/^(⚡|:zap:)/u, 'Speeding up'],
    [/^(💄|🎨|:lipstick:|:art:)/u, 'Polishing'],
    [/^(🔥|⚰|:fire:|:coffin:)/u, 'Trimming'],
    [/^(✅|🧪|:white_check_mark:|:test_tube:)/u, 'Testing'],
    [/^(🚧|:construction:)/u, 'Tinkering with'],
    [/^(🎉|:tada:)/u, 'Starting'],
    [/^(🔒|:lock:)/u, 'Hardening'],
    [/^(⬆|⬇|📌|:arrow_up:|:arrow_down:|:pushpin:)/u, dependencies],
    [/^(🔖|:bookmark:)/u, release],
    [/^(🚀|:rocket:)/u, 'Deploying'],
    [/^(👷|💚|:construction_worker:|:green_heart:)/u, pipeline],
    [/^(🔀|:twisted_rightwards_arrows:)/u, 'Merging work in'],
    [/^(⏪|:rewind:)/u, 'Reverting a change in'],
    [/^(🚚|:truck:)/u, 'Reshuffling'],
    [/^(🌐|:globe_with_meridians:)/u, 'Translating']
]

const releasePatterns: readonly (readonly [RegExp, string])[] = [
    [/^new (version|release)\b/i, 'Publishing a release to'],
    [/^[\w-]+\.[\w.-]+ version v?\d+\.\d+/i, 'Publishing a release to'],
    [/^v?\d+\.\d+(\.\d+)?[\w.+-]*(\s|:|$)/i, release],
    [/^(release|publish|tag|ship|cut|prepare)\b.*\bv?\d+\.\d+/i, release],
    [/^(cut|tag|prepare|prep|ship) (a |the |for )?(new |next )?release\b/i, release],
    [/^release$/i, release],
    [/^(bump|set|update|upgrade|increment) (the )?([\w-]+ )?version\b/i, release],
    [/^bump (to )?v?\d+\.\d+/i, release]
]

const messagePatterns: readonly (readonly [RegExp, string])[] = [
    [/^merged? (in|pull request|pr)\b/i, 'Merging a pull request in'],
    [/^merge (remote-tracking )?(branch|branches|tag|commit)\b/i, 'Merging branches in'],
    [/^(fix|resolve|solve)\w* .*\bconflicts?\b|^(merge )?conflicts?\b/i, 'Resolving conflicts in'],
    [/^revert "?(revert|reapply)\b/i, 'Restoring a change in'],
    [/^(initial|first)\b/i, 'Starting'],
    [/\btypos?\b/i, 'Fixing typos in'],
    [/^(fix|repair|unbreak)\w* (the )?(ci|pipelines?|workflows?|build)\b/i, 'Fixing the build of'],
    [
        /^(bump|update|upgrade|pin|refresh) .*\b(dependency|dependencies|deps|lockfile)\b/i,
        dependencies
    ],
    [/^bump \S+ from \S+ to \S+/i, dependencies],
    [
        /^(update|edit|add|write|rewrite|create|improve|expand)(e?d|s)? (the |a )?(\S+ )?(readme|changelog|docs|documentation|notes|guide|\S+\.mdx?)\b/i,
        docs
    ],
    [/^fix(ed|es)? (the |a )?(readme|docs|documentation)\b/i, docs],
    [/^(update|add|bump) (the )?(ci|workflows?|github actions?)\b/i, pipeline]
]

const phrases = new Map(
    Object.entries(actions).flatMap(([phrase, words]) =>
        words.split(' ').map((word) => [word, phrase] as const)
    )
)

const vagueTypes = new Set(['chore', 'misc', 'build'])
const fillers =
    /^((also|now|just|really|finally|properly|temporarily|actually|some|small|minor|quick|tiny|more|another|various|several|final|further|follow-up|attempt to|try to|continue|work on|a|an|the|re)[\s-]+)+(?=\p{L})/iu
const trailingNouns =
    /^\S+ (fix|fixes|polish|cleanup|refactor|tweaks?|updates?|tests|docs|rewrite|redesign|improvements?)\b/i
const prefixPattern = /^([a-z][\w./-]*)(?:\(([^)]*)\))?\s*!?\s*:\s+/i
const typePattern = /^([a-z]\w*)(?:\(([^)]*)\))?\s*!?\s*:\s*/i
// Matches emoji, their joiners and gitmoji shortcodes at the start of a message.
const emojiPattern = /^(?:(?:[\p{Extended_Pictographic}\u{FE0F}\u{200D}]+|:[a-z0-9_]+:)\s*)+/u
// Matches a leading ticket such as "[ABC-12]", "ABC-12:" or "#12".
const ticketPattern = /^(?:\[[^\]]*\d\]|\(?[A-Z]{2,}-\d+\)?|#\d+)\s*[:|-]?\s*/
const autosquashPattern = /^((fixup|squash|amend)!\s*)+/i

function stems(word: string) {
    const cut = [
        word.replace(/ies$|ied$/, 'y'),
        word.replace(/s$/, ''),
        word.replace(/es$/, ''),
        word.replace(/d$/, ''),
        word.replace(/ed$/, ''),
        word.replace(/ing$/, ''),
        word.replace(/ing$/, 'e')
    ]
    return [word, ...cut, ...cut.map((stem) => stem.replace(/([a-z])\1$/, '$1'))]
}

function actionPhrase(text: string) {
    const match = text
        .replace(fillers, '')
        .toLowerCase()
        .replace(/^(set|clean|speed|roll)(ting|ning|ing)? (up|back)\b/, '$1$3')
        .match(/\p{L}+/u)
    if (!match) return null
    const stem = stems(match[0]).find((candidate) => phrases.has(candidate))
    return stem ? (phrases.get(stem) ?? null) : null
}

function firstMatch(patterns: readonly (readonly [RegExp, string])[], text: string) {
    return patterns.find(([pattern]) => pattern.test(text))?.[1] ?? null
}

function strip(message: string) {
    return message
        .trim()
        .replace(autosquashPattern, '')
        .replace(emojiPattern, '')
        .replace(ticketPattern, '')
        .replace(emojiPattern, '')
        .trim()
}

function parseType(text: string) {
    const match = text.match(typePattern)
    const type = match?.[1].toLowerCase()
    if (!match || !type || !Object.hasOwn(typePhrases, type)) return null
    return { type, scope: match[2]?.toLowerCase() ?? '', rest: strip(text.slice(match[0].length)) }
}

function describe(text: string) {
    const noun = text.match(trailingNouns)?.[1]
    return (
        firstMatch(releasePatterns, text) ??
        firstMatch(messagePatterns, text) ??
        actionPhrase(text) ??
        (noun ? actionPhrase(noun) : null) ??
        (/^\S+ v?\d+\.\d+\.\d+/.test(text) ? release : null)
    )
}

/**
 * @name commitPhrase
 * @description Turns a commit subject into the opening of a sentence that ends in the repository name. Understands conventional commits, gitmoji, tickets, autosquash prefixes, releases, merges, reverts, dependency bumps and plain verbs in any tense. Falls back to "Working on", which holds for every commit.
 * @example
 * commitPhrase("fix(ui): keep the caret in place");
 */
export function commitPhrase(message: string) {
    const text = strip(message)
    if (!text) return firstMatch(emojiPhrases, message.trim()) ?? fallback

    const parsed = parseType(text)
    if (!parsed) {
        const plain = text.replace(prefixPattern, '')
        return (
            describe(text) ??
            describe(plain) ??
            firstMatch(emojiPhrases, message.trim()) ??
            fallback
        )
    }

    const { type, scope, rest } = parsed
    if (Object.hasOwn(scopePhrases, scope)) return scopePhrases[scope]
    if (vagueTypes.has(type)) {
        if (scope === 'release') return release
        const described = describe(rest)
        if (described) return described
    }
    if (type === 'fix' && /\btypos?\b/i.test(rest)) return 'Fixing typos in'
    return typePhrases[type]
}

/**
 * @name commitSubject
 * @description Cleans a commit subject for display by dropping the conventional commit type, emoji, ticket and autosquash prefixes, and by naming the branch of a merged pull request. Returns the original message when nothing would be left.
 * @example
 * commitSubject("feat(api): add sessions (#12)");
 */
export function commitSubject(message: string): string {
    const text = strip(message)
    const merged = text.match(/^Merge pull request (#\d+) from [^/\s]+\/(\S+)/i)
    if (merged) return `Merge ${merged[2]} (${merged[1]})`
    const typed = parseType(text)?.rest
    const subject = (typed || text)
        .replace(/^(revert|reapply) "(.+)"/i, (_, verb: string, inner: string) => {
            return `${verb} "${commitSubject(inner)}"`
        })
        .trim()
    if (!subject) return message.trim() || 'No commit message'
    if (!typed || /^v\d/.test(subject)) return subject
    return subject.charAt(0).toUpperCase() + subject.slice(1)
}
