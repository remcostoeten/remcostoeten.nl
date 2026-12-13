"use client";

import { useId } from "react";
import { cn } from "@/core/components/packages/cn";
import { useCopy } from "@/core/components/packages/use-copy";
import { CopyMark } from "./copy-mark";
import type { Framework } from "./framework";
import { useFramework } from "./framework-context";

type Props = {
  commands: Record<Framework, string>;
};

const explanations: Record<Framework, string> = {
  react: "Adds the component and all illustrations to components/empty-state",
  gpui: "Adds the gpui-empty-states crate to your Cargo.toml",
};

export function InstallCommand({ commands }: Props) {
  const { framework } = useFramework();
  const command = commands[framework];
  const tooltipId = useId();
  const [program, ...rest] = command.split(" ");
  const target = rest.pop();
  const { status, copy } = useCopy(command);

  return (
    <button
      aria-describedby={tooltipId}
      aria-label={status ?? `Copy the install command: ${command}`}
      className="group relative flex h-11 w-full cursor-copy items-center gap-3 border-y border-(--color-border-subtle) px-6 text-left font-mono text-[11px] text-muted-foreground outline-none transition-colors duration-150 ease-out hover:bg-foreground/3 hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground active:bg-foreground/5"
      onClick={() => void copy()}
      type="button"
    >
      <span aria-hidden="true" className="opacity-50 select-none">
        $
      </span>
      <span className="min-w-0 flex-1 truncate">
        <span className="text-foreground">{program}</span> {rest.join(" ")}{" "}
        <span className="text-foreground">{target}</span>
      </span>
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
      <span
        className="pointer-events-none absolute max-sm:hidden bottom-full left-6 z-20 mb-0.5 translate-y-1 rounded-md border border-(--color-border-subtle) bg-(--color-card-bg) px-2 py-0.5 text-[10px] leading-3.5 whitespace-nowrap text-foreground opacity-0 blur-[2px] shadow-lg transition-[opacity,translate,filter] duration-200 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:blur-none group-hover:delay-200 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:blur-none"
        id={tooltipId}
        role="tooltip"
      >
        {explanations[framework]}
      </span>
    </button>
  );
}
