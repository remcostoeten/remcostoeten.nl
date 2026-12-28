/**
 * @name whenIdle
 * @description Runs a callback once the browser has nothing more urgent to do, or after the timeout at the latest. Returns a function that cancels it.
 * @example
 * const cancel = whenIdle(() => preload(), 1500);
 */
export function whenIdle(callback: () => void, timeout: number) {
    if ('requestIdleCallback' in window) {
        const id = requestIdleCallback(callback, { timeout })
        return () => cancelIdleCallback(id)
    }
    const id = setTimeout(callback, 0)
    return () => clearTimeout(id)
}
