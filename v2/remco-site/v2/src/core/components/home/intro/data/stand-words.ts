export type StandWord = 'ugly' | 'slow' | 'dim'

export const restNotes = {
    pointer: 'Hover a word to try it on this intro.',
    touch: 'Tap a word to try it on this intro.'
} as const

export const standNotes: Record<StandWord, string> = {
    ugly: 'Nothing lines up. And yes, I chose these colors.',
    slow: '3.6 s to load two paragraphs and four buttons.',
    dim: '1.7:1 contrast up there. The minimum is 4.5:1.'
}

export const loadSeconds = 3.6
