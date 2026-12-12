"use client";

import Link from "next/link";
import { IntentLink } from "@/core/components/ui/intent-link";
import { wallEntries } from "./entries";
import type { Framework } from "./framework";

type Props = {
  framework: Framework;
  children: React.ReactNode;
};

const titles: Record<Framework, string> = {
  react: "Empty states for React",
  gpui: "Empty states for GPUI",
};

const linkClass =
  "text-foreground underline decoration-foreground/25 underline-offset-3 outline-none transition-colors duration-150 hover:decoration-foreground focus-visible:decoration-foreground";

const intros: Record<Framework, React.ReactNode> = {
  react: (
    <>
      <p>
        React empty state components I&apos;ve built to suit any project, with {wallEntries.length}
        &nbsp;animated illustrations for empty lists, searches, inboxes, uploads and more.
      </p>
      <p>
        Install them with one shadcn command, without extra dependencies, or click a state to copy
        its code. The text, illustration, actions, motion and colors are all props.
      </p>
      <p>
        Building a native app in Rust? The same set is available as{" "}
        <Link className={linkClass} href="/components/gpui-empty-states">
          GPUI empty states
        </Link>
        .
      </p>
    </>
  ),
  gpui: (
    <>
      <p>
        Empty state components for{" "}
        <a className={linkClass} href="https://www.gpui.rs" rel="noopener" target="_blank">
          GPUI
        </a>
        , the Rust framework for native apps by the team of{" "}
        <a className={linkClass} href="https://zed.dev" rel="noopener" target="_blank">
          Zed
        </a>
        . One crate with {wallEntries.length}&nbsp;animated illustrations for empty lists, searches,
        inboxes, uploads and more, without image files to ship.
      </p>
      <p>
        Click a state to copy its Rust code. The text, illustration, actions, motion and colors are
        all builder methods.
      </p>
      <p>
        Building for the web? The same set is available as{" "}
        <Link className={linkClass} href="/components/empty-states">
          React empty states
        </Link>
        .
      </p>
    </>
  ),
};

export function EmptyStatesHeader({ framework, children }: Props) {
  return (
    <header className="px-6 pt-6 pb-6">
      <nav aria-label="Breadcrumb">
        <ol className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <li>
            <Link className="ps-crumb" href="/">
              Home
            </Link>
          </li>
          <li className="flex gap-1.5">
            <span aria-hidden="true">/</span>
            <IntentLink className="ps-crumb" href="/components">
              Components
            </IntentLink>
          </li>
          <li className="flex gap-1.5">
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-foreground">
              Empty states
            </span>
          </li>
        </ol>
      </nav>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="font-reckless text-[28px] leading-9 font-light tracking-[-0.01em]">
          {titles[framework]}
        </h1>
        {children}
      </div>
      <div className="mt-3 max-w-[62ch] space-y-3 text-[13px] leading-[1.65] text-balance text-muted-foreground">
        {intros[framework]}
      </div>
    </header>
  );
}
