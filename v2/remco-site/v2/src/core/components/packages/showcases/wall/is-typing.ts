/**
 * @name isTyping
 * @description Tells whether a key press goes to a form field, so a shortcut can leave it alone.
 * @example
 * if (isTyping(event.target)) return;
 */
export function isTyping(target: EventTarget | null) {
    return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
}
