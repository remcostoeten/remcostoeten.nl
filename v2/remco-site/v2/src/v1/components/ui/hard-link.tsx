import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  prefetch?: boolean;
};

/**
 * @name HardLink
 * @description Stands in for next/link inside the old v1 homepage. It always does a full page load, so the v1 stylesheet never follows a visitor onto a v2 page.
 * @example
 * <HardLink href="/about">About</HardLink>
 */
export default function HardLink({ prefetch: _prefetch, ...props }: Props) {
  return <a {...props} />;
}
