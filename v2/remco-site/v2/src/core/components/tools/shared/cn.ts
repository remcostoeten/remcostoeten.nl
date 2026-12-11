import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * @name cn
 * @description Joins class names and resolves conflicting Tailwind utilities so later classes win.
 * @example cn("h-9 px-3", isCompact && "h-7 px-2")
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
