import { createCn } from 'cn/config'

/**
 * @name cn
 * @description Joins class names, skips falsy values and resolves conflicting Tailwind utilities so later classes win. Knows the custom theme names from globals.css.
 * @example
 * cn("h-9 px-3 text-sm", compact && "h-7 px-2 text-xxs");
 */
export const cn = createCn({
    extend: {
        theme: {
            text: ['xxs'],
            ease: ['out-quint']
        }
    }
})
