import type { CSSProperties } from "react";
import type { FanPlacement } from "../data/intro-data";

export type FanStyle = CSSProperties & Record<"--r" | "--x" | "--y", string>;

/**
 * @name fanStyle
 * @description Turns a fan placement into the custom properties the `.fan-card` hover transform reads.
 * @example <span className="fan-card" style={fanStyle({ rotate: -14, x: -46, y: 0 })} />
 */
export function fanStyle({ rotate, x, y }: FanPlacement, base: CSSProperties = {}): FanStyle {
  return { ...base, "--r": `${rotate}deg`, "--x": `${x}px`, "--y": `${y}px` };
}
