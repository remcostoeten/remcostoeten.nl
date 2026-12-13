"use client";

import { memo, useEffect, useRef } from "react";
import { cn } from "@/core/components/packages/cn";
import { HighlightedLine } from "@/core/components/packages/code/highlight";
import { hangingIndent } from "@/core/components/packages/code/hanging-indent";
import { useCopy } from "@/core/components/packages/use-copy";
import { CodeHover } from "./code-hover";
import { CopyLabel } from "./copy-label";
import { CopyMark } from "./copy-mark";
import type { Framework } from "./framework";
import { useFramework } from "./framework-context";
import { KeyCap } from "./key-cap";
import { symbolDocs, type SymbolDoc } from "./symbol-docs";
import { useClippedHeight } from "./use-clipped-height";

type Props = {
  code: string;
  framework: Framework;
  className?: string;
};

const headerHeight = 40;

function CodeLine({ line, docs }: { line: string; docs: ReadonlyMap<string, SymbolDoc> }) {
  const bareProp = line.match(/^\s+(\w+)$/)?.[1];
  if (!bareProp) return <HighlightedLine line={line} symbols={docs} />;
  return (
    <>
      {line.slice(0, -bareProp.length)}
      <span
        className="rounded-[2px] text-[hsl(var(--sh-function))] transition-colors duration-100 ease-out data-active:bg-foreground/12"
        data-symbol={docs.has(bareProp) ? bareProp : undefined}
      >
        {bareProp}
      </span>
    </>
  );
}

const CodeLines = memo(function CodeLines({
  code,
  docs,
}: {
  code: string;
  docs: ReadonlyMap<string, SymbolDoc>;
}) {
  return (
    <code>
      {code.split("\n").map((line, index) => (
        <span
          className="block min-h-5.5 whitespace-pre-wrap text-balance [overflow-wrap:anywhere]"
          key={`${index}-${line}`}
          style={hangingIndent(line)}
        >
          <CodeLine docs={docs} line={line} />
        </span>
      ))}
    </code>
  );
});

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

export function CodePane({ code, framework, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const { status, copy } = useCopy(code);
  const lineCount = code.split("\n").length;
  const { switched } = useFramework();
  const docs = symbolDocs[framework];
  const { frameRef, contentRef, clipped, cut, height, expanded, toggle } = useClippedHeight();
  const canToggle = cut || (clipped && expanded);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isTyping(event.target) || ref.current?.closest("[inert]")) return;
      if (event.key.toLowerCase() === "c") void copy();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [copy]);

  useEffect(() => {
    if (!canToggle) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      if (isTyping(event.target) || ref.current?.closest("[inert]")) return;
      if (event.key.toLowerCase() === "v") toggleCode();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [canToggle, expanded]);

  function toggleCode() {
    const pane = ref.current;
    if (expanded && pane && pane.getBoundingClientRect().top < headerHeight) pane.scrollIntoView();
    toggle();
  }

  function copyUnlessSelecting() {
    if (getSelection()?.isCollapsed ?? true) void copy();
  }

  return (
    <div
      className={cn(
        "pk-ink pk-copy group relative flex scroll-mt-10 min-w-0 flex-col border-(--color-border-subtle) bg-(--color-project-card-inner)",
        className,
      )}
      data-copied={status === "Copied" ? "" : undefined}
      onClick={copyUnlessSelecting}
      ref={ref}
    >
      <div
        className={cn(
          "shrink-0 grow",
          clipped && "overflow-clip",
          cut && "mask-b-from-[calc(100%-9rem)] mask-b-to-[calc(100%-2.5rem)]",
        )}
        data-cut={cut ? "" : undefined}
        ref={frameRef}
        style={{ height }}
      >
        <div ref={contentRef}>
          <CodeHover
            key={framework}
            className={cn(
              "flex-1 outline-none pt-4 pr-4 pb-5 pl-5 font-mono text-[11.5px] leading-5.5 text-[hsl(var(--sh-faint))] [font-variant-ligatures:none] transition-opacity duration-200 ease-out",
              switched && "starting:opacity-0",
            )}
            docs={docs}
          >
            <CodeLines code={code} docs={docs} />
          </CodeHover>
        </div>
      </div>
      {canToggle ? (
        <button
          aria-expanded={expanded}
          className={cn(
            "relative flex h-11 w-full shrink-0 cursor-pointer items-center justify-between px-5 font-mono text-[11px] text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:text-foreground",
            cut && "-mt-11",
          )}
          onClick={(event) => {
            event.stopPropagation();
            toggleCode();
          }}
          type="button"
        >
          {expanded ? "Show less" : `View all ${lineCount} lines`}
          <KeyCap>V</KeyCap>
        </button>
      ) : null}
      <button
        className={cn(
          "flex h-11 shrink-0 items-center justify-between border-t border-(--color-border-subtle) px-5 font-mono text-[11px] outline-none transition-colors duration-150 ease-out group-hover:bg-foreground/3 group-hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground",
          status ? "text-foreground" : "text-muted-foreground",
        )}
        data-copy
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
