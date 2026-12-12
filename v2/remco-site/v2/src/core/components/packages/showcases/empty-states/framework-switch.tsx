"use client";

import Link from "next/link";
import { cn } from "@/core/components/packages/cn";
import { frameworks, type Framework } from "./framework";

type Props = {
  framework: Framework;
  search: string;
};

export function FrameworkSwitch({ framework, search }: Props) {
  return (
    <nav aria-label="Framework" className="-mx-2 flex font-mono text-[11px]">
      {frameworks.map(({ id, label, href }) => (
        <Link
          aria-current={id === framework ? "page" : undefined}
          className={cn(
            "flex h-7 items-center rounded-sm px-2 outline-none transition-colors duration-150 ease-out",
            id === framework
              ? "bg-foreground/8 text-foreground focus-visible:bg-foreground/14"
              : "text-muted-foreground hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground",
          )}
          href={`${href}${search}`}
          key={id}
          prefetch
          replace
          scroll={false}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
