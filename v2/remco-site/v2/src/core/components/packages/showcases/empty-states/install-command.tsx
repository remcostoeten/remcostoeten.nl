"use client";

import { cn } from "@/core/components/packages/cn";
import { useCopy } from "@/core/components/packages/use-copy";
import { CopyMark } from "./copy-mark";

type Props = {
  command: string;
};

export function InstallCommand({ command }: Props) {
  const { status, copy } = useCopy(command);

  return (
    <button
      aria-label={status ?? `Copy the install command: ${command}`}
      className="group flex h-11 w-full cursor-copy items-center gap-3 border-y border-(--color-border-subtle) px-6 text-left font-mono text-[11px] text-muted-foreground outline-none transition-colors duration-150 ease-out hover:bg-foreground/3 hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground active:bg-foreground/5"
      onClick={() => void copy()}
      type="button"
    >
      <span aria-hidden="true" className="opacity-50 select-none">
        $
      </span>
      <span className="min-w-0 flex-1 truncate">{command}</span>
      <span
        aria-live="polite"
        className={cn(
          "text-foreground transition-opacity duration-150 ease-out",
          !status && "opacity-0",
        )}
      >
        {status}
      </span>
      <CopyMark done={status === "Copied"} />
    </button>
  );
}
