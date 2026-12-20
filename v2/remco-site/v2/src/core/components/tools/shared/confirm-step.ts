import { toast } from '@/core/components/tools/ui/toast'

const WINDOW_MS = 4000

let armedKey: string | null = null
let armedAt = 0

/**
 * @name confirmStep
 * @description Inline two-step confirmation for destructive actions. The first call arms the action and announces the question in the live region; a second call with the same key within four seconds confirms it.
 * @example if (!confirmStep("clear-both", "Clear both sides?")) return
 */
export function confirmStep(key: string, question: string): boolean {
    const now = Date.now()
    if (armedKey === key && now - armedAt < WINDOW_MS) {
        armedKey = null
        return true
    }
    armedKey = key
    armedAt = now
    toast.warning(question, { description: 'Do it again to confirm.' })
    return false
}
