"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/core/components/packages/cn";
import { HighlightedLine } from "@/core/components/packages/code/highlight";
import { useCopy } from "@/core/components/packages/use-copy";
import { CopyMark } from "./copy-mark";
import { KeyCap } from "./key-cap";

type Props = {
  code: string;
  className?: string;
};

function hangingIndent(line: string): React.CSSProperties {
  const width = `${line.length - line.trimStart().length + 2}ch`;
  return { paddingLeft: width, textIndent: `-${width}` };
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export function CodePane({ code, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { status, count, copy } = useCopy(code);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isTyping(event.target) || ref.current?.closest("[inert]")) return;
      if (event.key.toLowerCase() === "c") void copy();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [copy]);

  function copyUnlessSelecting() {
    if (getSelection()?.isCollapsed ?? true) void copy();
  }

  return (
    <div
      className={cn(
        "group relative flex min-w-0 cursor-copy flex-col border-(--color-border-subtle) bg-[hsl(var(--sh-background))]",
        className,
      )}
      onClick={copyUnlessSelecting}
      ref={ref}
    >
      <pre className="min-h-0 flex-1 overflow-y-auto px-5 py-4 font-mono text-[11px] leading-5 text-[hsl(var(--sh-text))] [scrollbar-width:thin]">
        <code>
          {code.split("\n").map((line, index) => (
            <span
              className="block min-h-5 whitespace-pre-wrap [overflow-wrap:anywhere]"
              key={`${index}-${line}`}
              style={hangingIndent(line)}
            >
              <HighlightedLine line={line} />
            </span>
          ))}
        </code>
      </pre>
      <button
        className={cn(
          "flex h-11 shrink-0 cursor-copy items-center justify-between border-t border-(--color-border-subtle) px-5 font-mono text-[11px] outline-none transition-colors duration-150 ease-out group-hover:bg-foreground/3 group-hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground",
          status ? "text-foreground" : "text-muted-foreground",
        )}
        onClick={(event) => {
          event.stopPropagation();
          void copy();
        }}
        type="button"
      >
        <span className="flex items-center gap-2.5">
          <CopyMark done={status === "Copied"} />
          <span aria-live="polite">{status ?? "Copy code"}</span>
        </span>
        <KeyCap>C</KeyCap>
      </button>
      {count > 0 ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          key={count}
        >
          <span className="absolute inset-0 animate-[pk-sweep_600ms_var(--ease-out-quint)_both] bg-linear-to-b from-transparent via-foreground/12 to-transparent" />
        </span>
      ) : null}
    </div>
  );
}
