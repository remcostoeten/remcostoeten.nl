import type { CSSProperties } from "react";

type CustomProperties = Record<`--${string}`, string | number>;

/**
 * @name cssVars
 * @description Builds an inline style object with CSS custom properties, optionally merged with regular style
 * properties, since React's style type has no slot for `--*` keys.
 * @example <i style={cssVars({ "--i": 3, "--v": "0.5" }, { height: "40%" })} />
 */
export function cssVars(vars: CustomProperties, base: CSSProperties = {}): CSSProperties {
  return Object.assign({}, base, vars);
}
