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

function ImportLine({ line }: { line: string }) {
  const pathStart = line.indexOf('"');
  if (pathStart < 0) return line;
  return (
    <>
      {line.slice(0, pathStart)}
      <span className="inline-block indent-0">{line.slice(pathStart)}</span>
    </>
  );
}

function CodeLine({ line }: { line: string }) {
  const isBareProp = /^\s+\w+$/.test(line);
  if (isBareProp) return <span className="text-[hsl(var(--sh-soft))]">{line}</span>;
  return <HighlightedLine line={line} />;
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export function CodePane({ code, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { status, count, copy } = useCopy(code);
  const lines = code.split("\n");
  const importEnd = lines.indexOf("");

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
        "group relative flex min-w-0 cursor-copy flex-col border-(--color-border-subtle) bg-[hsl(var(--sh-background))] [--sh-function:var(--sh-soft)] [--sh-keyword:var(--sh-faint)] [--sh-string:var(--sh-accent)] [--sh-tag:var(--sh-text)]",
        className,
      )}
      onClick={copyUnlessSelecting}
      ref={ref}
    >
      <pre className="min-h-0 flex-1 overflow-y-auto py-4 pr-2.5 pl-9 font-mono text-[11px] leading-5 text-[hsl(var(--sh-faint))] [font-variant-ligatures:none] [scrollbar-width:thin]">
        <code>
          {lines.map((line, index) => (
            <span
              className="relative block min-h-5 whitespace-pre-wrap [overflow-wrap:anywhere]"
              key={`${index}-${line}`}
              style={hangingIndent(line)}
            >
              <span
                aria-hidden="true"
                className="absolute top-0 -left-7 w-4 text-right indent-0 text-[9px] text-[hsl(var(--sh-faint))] opacity-60 select-none"
              >
                {index + 1}
              </span>
              {index < importEnd ? <ImportLine line={line} /> : <CodeLine line={line} />}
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
