/**
 * @name cn
 * @description Joins class names and skips falsy values, for conditional Tailwind classes.
 * @example cn("btn", active && "text-foreground")
 */
export function cn(...names: ReadonlyArray<string | false | null | undefined>) {
  return names.filter(Boolean).join(" ");
}
