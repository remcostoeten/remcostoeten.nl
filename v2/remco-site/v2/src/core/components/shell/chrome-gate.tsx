"use client";

import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
  bare: React.ReactNode;
};

/**
 * @name ChromeGate
 * @description Renders the page without the v2 header and footer on the old v1 homepage, and with them everywhere else.
 * @example
 * <ChromeGate bare={children}>
 *   <Shell>{children}</Shell>
 * </ChromeGate>
 */
export function ChromeGate({ children, bare }: Props) {
  return usePathname() === "/v1" ? bare : children;
}
