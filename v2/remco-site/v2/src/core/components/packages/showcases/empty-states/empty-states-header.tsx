"use client";

import Link from "next/link";
import { cn } from "@/core/components/packages/cn";
import { cargoToml } from "@/core/components/packages/showcases/gpui/states";
import { IntentLink } from "@/core/components/ui/intent-link";
import { wallEntries } from "./entries";
import { frameworks, type Framework } from "./framework";
import { useFramework } from "./framework-context";
import type { SymbolDoc } from "./symbol-docs";
import { TermLink } from "./term-link";

type Props = {
  children: React.ReactNode;
};

const linkClass =
  "text-foreground underline decoration-foreground/25 underline-offset-3 outline-none transition-colors duration-150 hover:decoration-foreground focus-visible:decoration-foreground";

const wordColors: Record<Framework, string> = {
  react: "text-[hsl(var(--sh-function))]",
  gpui: "text-[hsl(var(--sh-tag))]",
};

const terms = {
  shadcn: {
    signature: 'import { Button } from "@/components/ui/button"',
    text: "Ready-made React components that are copied into your project as source code, so you can change them. Its command also installs components from other sites, like this one.",
  },
  gpui: {
    signature: "extern crate gpui",
    text: "A UI framework for Rust that draws with the graphics card. Its styling reads like Tailwind.",
  },
  zed: {
    signature: "zed.dev",
    text: "A code editor written in Rust. GPUI was made for it and draws its whole interface.",
  },
  crate: {
    signature: cargoToml.match(/^gpui-empty-states = .*$/m)?.[0] ?? "gpui-empty-states",
    text: "A Rust package. This one is on crates.io under the MIT license, with the docs on docs.rs.",
  },
} satisfies Record<string, SymbolDoc>;

const intros: Record<Framework, React.ReactNode> = {
  react: (
    <>
      <p>
        React empty state components I&apos;ve built to suit any project, with {wallEntries.length}
        &nbsp;animated illustrations for empty lists, searches, inboxes, uploads and more.
      </p>
      <p>
        Install them with one{" "}
        <TermLink doc={terms.shadcn} href="https://ui.shadcn.com">
          shadcn
        </TermLink>{" "}
        command, without extra dependencies, or click a state to copy its code. The text,
        illustration, actions, motion and colors are all props.
      </p>
      <p>
        Building a native app in Rust? The same set is available as{" "}
        <Link className={linkClass} href="/components/gpui-empty-states">
          GPUI empty states
        </Link>
        .
      </p>
      <p>
        Further down you can read{" "}
        <a className={linkClass} href="#when-to-use">
          when to use one
        </a>
        ,{" "}
        <a className={linkClass} href="#anatomy">
          what goes in it
        </a>{" "}
        and{" "}
        <a className={linkClass} href="#install">
          how to install it
        </a>
        .
      </p>
    </>
  ),
  gpui: (
    <>
      <p>
        Empty state components for{" "}
        <TermLink doc={terms.gpui} href="https://www.gpui.rs">
          GPUI
        </TermLink>
        , the Rust framework for native apps by the team of{" "}
        <TermLink doc={terms.zed} href="https://zed.dev">
          Zed
        </TermLink>
        . One{" "}
        <TermLink doc={terms.crate} href="https://crates.io/crates/gpui-empty-states">
          crate
        </TermLink>{" "}
        with {wallEntries.length}&nbsp;animated illustrations for empty lists, searches, inboxes,
        uploads and more, without image files to ship.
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
      <p>
        Further down you can read how to{" "}
        <a className={linkClass} href="#install">
          install
        </a>{" "}
        and{" "}
        <a className={linkClass} href="#usage">
          use
        </a>{" "}
        it, the{" "}
        <a className={linkClass} href="#api">
          API
        </a>{" "}
        and the{" "}
        <a className={linkClass} href="#faq">
          FAQ
        </a>
        .
      </p>
    </>
  ),
};

export function EmptyStatesHeader({ children }: Props) {
  const { framework, switched } = useFramework();
  const label = frameworks.find(({ id }) => id === framework)?.label;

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
          Empty states for{" "}
          <span
            className={cn(
              "pk-ink inline-block font-mono text-[0.86em] tracking-[-0.04em] transition-[opacity,translate] duration-250 ease-(--ease-out-quint)",
              wordColors[framework],
              switched && "starting:translate-y-1.5 starting:opacity-0",
            )}
            key={framework}
          >
            {label}
          </span>
        </h1>
        {children}
      </div>
      <div className="mt-3 grid max-w-[62ch] text-[13px] leading-[1.65] text-balance text-muted-foreground">
        {frameworks.map(({ id }) => (
          <div
            className={cn(
              "col-start-1 row-start-1 space-y-3 transition-opacity ease-out",
              id === framework ? "duration-200" : "invisible opacity-0 duration-0",
            )}
            inert={id !== framework}
            key={id}
          >
            {intros[id]}
          </div>
        ))}
      </div>
    </header>
  );
}
