"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatedHeartIcon } from "@/core/components/packages/animated-icons/icons/heart";
import { cn } from "@/core/components/packages/cn";
import { KeyCap } from "./key-cap";

type Props = {
  name: string;
  active: boolean;
  note: string;
  onToggle: () => void;
  onNote: (message: string) => void;
};

const thanksDuration = 1100;

export function FavoriteButton({ name, active, note, onToggle, onNote }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const fieldId = useId();
  const [popping, setPopping] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [draft, setDraft] = useState(note);

  useEffect(() => {
    if (!open) return;
    fieldRef.current?.focus({ preventScroll: true });

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function closeOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [open]);

  useEffect(() => {
    if (!sent) return;
    const timer = window.setTimeout(() => setOpen(false), thanksDuration);
    return () => window.clearTimeout(timer);
  }, [sent]);

  function toggle() {
    const next = !active;
    setPopping(next);
    onToggle();
    if (next) {
      setDraft(note);
      setSent(false);
      setMounted(true);
    }
    setOpen(next);
  }

  function send() {
    const message = draft.trim();
    if (!message) return;
    onNote(message);
    setSent(true);
  }

  const reveal = cn(
    "transition-[opacity,translate,filter] ease-[cubic-bezier(0.23,1,0.32,1)]",
    open
      ? "translate-y-0 opacity-100 blur-none delay-75 duration-300"
      : "-translate-y-1 opacity-0 blur-[2px] duration-100",
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-10" ref={rootRef}>
      <button
        aria-expanded={open}
        aria-label={active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
        aria-pressed={active}
        className={cn(
          "pointer-events-auto absolute top-2 right-2 z-10 flex size-8 cursor-pointer items-center justify-center rounded-md outline-none transition-[opacity,scale,filter,color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/tile:duration-200 hover:bg-foreground/5 focus-visible:bg-foreground/6 focus-visible:opacity-100 focus-visible:blur-none active:scale-90 group-hover/tile:scale-100 group-hover/tile:opacity-100 group-hover/tile:blur-none [@media(hover:none)]:scale-100 [@media(hover:none)]:opacity-100 [@media(hover:none)]:blur-none",
          active
            ? "scale-100 text-rose-500 opacity-100 blur-none"
            : "scale-90 text-muted-foreground opacity-0 blur-[2px] hover:text-foreground focus-visible:text-foreground",
        )}
        onClick={toggle}
        type="button"
      >
        {popping ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 animate-[pk-heart-burst_440ms_cubic-bezier(0.23,1,0.32,1)_forwards] rounded-full border border-current"
          />
        ) : null}
        <AnimatedHeartIcon
          className={cn(popping && "animate-[pk-heart-pop_440ms_cubic-bezier(0.23,1,0.32,1)]")}
          filled={active}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setPopping(false);
          }}
        />
      </button>
      {mounted ? (
        <form
          aria-label={`Feedback on ${name}`}
          className={cn(
            "absolute inset-x-2 top-11 overflow-hidden rounded-lg border border-(--color-border-subtle) bg-(--color-card-bg) transition-[clip-path,opacity,visibility]",
            open
              ? "pointer-events-auto opacity-100 duration-[380ms] ease-(--pk-ease-drawer) [clip-path:inset(0_0_0_0_round_8px)] starting:opacity-0 starting:[clip-path:inset(0_0_100%_calc(100%-32px)_round_8px)]"
              : "invisible opacity-0 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [clip-path:inset(0_0_100%_calc(100%-32px)_round_8px)]",
          )}
          inert={!open}
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          {sent ? (
            <p className="flex h-[104px] flex-col items-center justify-center gap-1.5 text-xs text-muted-foreground transition-[opacity,translate,filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0 starting:blur-[2px]">
              <AnimatedHeartIcon className="text-rose-500" filled size={14} />
              Thanks, noted.
            </p>
          ) : (
            <>
              <label className="sr-only" htmlFor={fieldId}>
                What do you like about {name}?
              </label>
              <textarea
                className={cn(
                  "block h-[68px] w-full resize-none bg-transparent px-3 pt-2.5 text-xs leading-5 text-foreground outline-none placeholder:text-muted-foreground",
                  reveal,
                )}
                id={fieldId}
                maxLength={500}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault();
                    send();
                  }
                }}
                placeholder="What do you like about it?"
                ref={fieldRef}
                value={draft}
              />
              <div
                className={cn(
                  "flex h-9 items-center justify-between border-t border-(--color-border-subtle) pr-1.5 pl-3",
                  reveal,
                )}
              >
                <span className="flex items-center gap-1" aria-hidden="true">
                  <KeyCap>Ctrl</KeyCap>
                  <KeyCap>↵</KeyCap>
                </span>
                <button
                  className={cn(
                    "ml-auto flex h-6 cursor-pointer items-center gap-1 rounded-md px-2 font-mono text-[11px] outline-none transition-[color,background-color,scale] duration-150 ease-out active:scale-[0.97] disabled:cursor-default",
                    draft.trim()
                      ? "text-foreground hover:bg-foreground/6 focus-visible:bg-foreground/6"
                      : "text-muted-foreground",
                  )}
                  disabled={!draft.trim()}
                  type="submit"
                >
                  Send
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </>
          )}
        </form>
      ) : null}
    </div>
  );
}
