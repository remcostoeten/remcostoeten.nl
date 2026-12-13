"use client";

import { useEffect, useRef } from "react";
import { isTyping } from "./is-typing";
import { KeyCap } from "./key-cap";

type Props = {
  label: string;
  query: string;
  count: string;
  onChange: (query: string) => void;
  onSubmit: () => void;
};

export function WallSearch({ label, query, count, onChange, onSubmit }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      ref.current?.focus();
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <search className="group/search relative flex h-11 items-center gap-3 border-b border-(--color-border-subtle) px-6 text-muted-foreground transition-colors duration-150 ease-out focus-within:bg-foreground/5 focus-within:text-foreground hover:bg-foreground/3 focus-within:hover:bg-foreground/5">
      <svg
        aria-hidden="true"
        className="size-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.5"
        viewBox="0 0 16 16"
      >
        <circle cx="7" cy="7" r="4.5" />
        <path d="m10.5 10.5 3.5 3.5" />
      </svg>
      <input
        aria-label={label}
        autoCapitalize="none"
        autoComplete="off"
        className="h-full min-w-0 flex-1 appearance-none bg-transparent text-[13px] text-foreground outline-none placeholder:text-muted-foreground pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") onSubmit();
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          if (query) onChange("");
          else event.currentTarget.blur();
        }}
        placeholder={label}
        ref={ref}
        spellCheck={false}
        type="search"
        value={query}
      />
      <span className="font-mono text-[11px] text-muted-foreground" role="status">
        {count}
      </span>
      {query ? (
        <button
          className="-mr-2 h-7 cursor-pointer rounded-sm px-2 font-mono text-[11px] text-muted-foreground outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:bg-foreground/8 focus-visible:text-foreground pointer-coarse:h-9"
          onClick={() => {
            onChange("");
            ref.current?.focus();
          }}
          type="button"
        >
          Clear
        </button>
      ) : (
        <span aria-hidden="true" className="group-focus-within/search:invisible">
          <KeyCap>/</KeyCap>
        </span>
      )}
    </search>
  );
}
