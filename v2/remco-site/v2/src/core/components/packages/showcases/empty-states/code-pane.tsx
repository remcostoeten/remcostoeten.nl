"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/core/components/packages/cn";
import { HighlightedLine } from "@/core/components/packages/code/highlight";
import { useCopy } from "@/core/components/packages/use-copy";
import { CopyLabel } from "./copy-label";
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
  return (
    <span className="-mr-5 block overflow-hidden whitespace-pre mask-r-from-[calc(100%-2.5rem)]">
      {line.split(/(\b[A-Z]\w*)/).map((part, index) =>
        index % 2 ? (
          <span className="text-[hsl(var(--sh-soft))]" key={index}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}

function CodeLine({ line }: { line: string }) {
  const isBareProp = /^\s+\w+$/.test(line);
  if (isBareProp) return <span className="text-[hsl(var(--sh-muted))]">{line}</span>;
  return <HighlightedLine line={line} />;
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export function CodePane({ code, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { status, copy } = useCopy(code);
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
        "group relative flex min-w-0 cursor-copy flex-col border-(--color-border-subtle) [--sh-function:var(--sh-muted)] [--sh-keyword:var(--sh-faint)] [--sh-string:var(--sh-strong)] [--sh-tag:var(--sh-soft)]",
        className,
      )}
      onClick={copyUnlessSelecting}
      ref={ref}
    >
      <pre className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4.5 font-mono text-xs leading-5.5 text-[hsl(var(--sh-faint))] [font-variant-ligatures:none] [scrollbar-width:thin]">
        <code className="my-auto">
          {lines.map((line, index) => (
            <span
              className="block min-h-5.5 whitespace-pre-wrap [overflow-wrap:anywhere]"
              key={`${index}-${line}`}
              style={index < importEnd ? undefined : hangingIndent(line)}
            >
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
          <CopyLabel status={status} />
        </span>
        <KeyCap lit={status === "Copied"}>C</KeyCap>
      </button>
    </div>
  );
}
