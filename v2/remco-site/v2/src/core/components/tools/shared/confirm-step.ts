import { toast } from '@/core/components/tools/ui/toast'

let armed: { key: string; id: number } | null = null

/**
 * @name confirmStep
 * @description Inline two-step confirmation for destructive actions. The first call arms the action and shows the question; a second call with the same key confirms it. The action stays armed while the question is on screen, so Escape or dismissing it cancels.
 * @example if (!confirmStep("clear-both", "Clear both sides?")) return
 */
export function confirmStep(key: string, question: string): boolean {
    if (armed && armed.key === key && toast.isVisible(armed.id)) {
        toast.dismiss(armed.id)
        armed = null
        return true
    }
    if (armed) toast.dismiss(armed.id)
    armed = { key, id: toast.warning(question, { description: 'Do it again to confirm.' }) }
    return false
}
