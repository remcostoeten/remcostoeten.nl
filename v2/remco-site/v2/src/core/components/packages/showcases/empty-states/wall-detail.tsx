"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/core/components/packages/cn";
import { EmptyState } from "@/core/components/packages/empty-state/empty-state";
import { CodePane } from "./code-pane";
import type { DemoEntry, DemoValues } from "./entries";
import type { Framework } from "./framework";
import { useFramework } from "./framework-context";
import { KeyCap } from "./key-cap";
import { PropEditor } from "./prop-editor";
import { buildRustUsage, rustCall, rustLink } from "./rust-usage";
import {
  actionLabel,
  buildUsage,
  parseEntrance,
  parseLoop,
  parsePointer,
  supportedValues,
} from "./usage";

type Props = {
  entry: DemoEntry;
  side?: "left" | "right";
  still: boolean;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onClose: () => void;
};

const textButton =
  "cursor-pointer font-mono text-[11px] outline-none transition-colors duration-150 ease-out hover:text-foreground focus-visible:text-foreground after:absolute after:-inset-x-2 after:-inset-y-3.5";

const slideClass = "transition-[translate] duration-400 ease-(--ease-out-quint) delay-100";

const colors = {
  background: "var(--color-page-bg)",
  foreground: "var(--foreground)",
  muted: "var(--muted-foreground)",
  border: "var(--border)",
  surface: "var(--color-page-bg)",
};

function importLines(entry: DemoEntry) {
  return [
    'import { EmptyState } from "@/components/empty-state/empty-state";',
    `import { ${entry.imports.join(", ")} } from "@/components/empty-state/${entry.source ?? "illustrations"}";`,
  ];
}

function startValues(entry: DemoEntry): DemoValues {
  return {
    ...entry.defaults,
    size: entry.size ?? "md",
    showActions: false,
    showGuides: false,
    showLink: false,
  };
}

function usageCode(framework: Framework, entry: DemoEntry, values: DemoValues) {
  if (framework === "gpui") return buildRustUsage(entry, values);
  return [...importLines(entry), "", buildUsage(entry, values)].join("\n");
}

export function WallDetail({
  entry,
  side = "left",
  still,
  editing,
  onEditingChange,
  onClose,
}: Props) {
  const { framework } = useFramework();
  const codeLeft = side === "right";
  const slide = !still && slideClass;
  const isGpui = framework === "gpui";
  const previewRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState("");
  const [replay, setReplay] = useState(0);
  const [chosen, setValues] = useState(() => startValues(entry));
  const values = supportedValues(framework, entry, chosen);
  const initial = startValues(entry);
  const speed = Number(values.speed);
  const edited =
    JSON.stringify(values) !== JSON.stringify(supportedValues(framework, entry, initial));
  const code = usageCode(framework, entry, values);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      for (const animation of previewRef.current?.getAnimations({ subtree: true }) ?? []) {
        if (animation.effect?.getTiming().iterations === Infinity) animation.playbackRate = speed;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [speed, values.loop, values.variant, replay]);

  function update(key: keyof DemoValues, value: string | boolean) {
    setValues((current) => ({ ...current, [key]: value }));
    if (key === "animated") setReplay((count) => count + 1);
  }

  return (
    <div className="col-span-full min-w-0 border-r border-b border-(--color-border-subtle)">
      <div
        className={cn(
          "grid overflow-hidden",
          codeLeft ? "sm:grid-cols-[2fr_1fr]" : "sm:grid-cols-[1fr_2fr]",
        )}
      >
        <div className={cn("flex min-w-0 flex-col", codeLeft && "sm:order-2")}>
          <div
            className={cn(
              "relative flex min-h-72 sm:min-h-86 flex-1 items-center py-12 sm:[&_.grid-cols-2]:grid-cols-1",
              slide,
              codeLeft
                ? "sm:starting:-translate-x-1/2 sm:in-data-[state=warm]:-translate-x-1/2"
                : "sm:starting:translate-x-1/2 sm:in-data-[state=warm]:translate-x-1/2",
            )}
            ref={previewRef}
          >
            <EmptyState
              actions={
                values.showActions
                  ? entry.actions.map((action, index) => ({
                      id: action.id,
                      label: actionLabel(values, index),
                      icon: action.icon,
                      variant: action.variant,
                      onClick: () =>
                        setPressed(
                          `This button calls ${isGpui ? rustCall(action) : action.call}(), which you write.`,
                        ),
                    }))
                  : []
              }
              animated={parseEntrance(values.animated)}
              colors={colors}
              description={values.description}
              guides={
                values.showGuides
                  ? entry.guides?.items.map(({ id, label, icon, href }) => ({
                      id,
                      label,
                      icon,
                      href,
                      onClick: (event) => {
                        event.preventDefault();
                        setPressed(
                          isGpui
                            ? `This guide opens ${rustLink(href)}.`
                            : `This guide links to ${href} in your app.`,
                        );
                      },
                    }))
                  : undefined
              }
              guidesTitle={entry.guides?.title}
              headingLevel="h2"
              illustration={
                <div style={{ zoom: values.scale }}>{entry.illustration(values.variant)}</div>
              }
              key={replay}
              link={
                entry.link && values.showLink
                  ? {
                      label: (
                        <>
                          Learn more about <strong>{values.linkTopic}</strong>
                        </>
                      ),
                      href: entry.link.href,
                      onClick: (event) => {
                        event.preventDefault();
                        setPressed(
                          isGpui
                            ? `This link opens ${rustLink(entry.link?.href ?? "")}.`
                            : `This link opens ${entry.link?.href} in your app.`,
                        );
                      },
                    }
                  : undefined
              }
              loop={parseLoop(entry, values.loop)}
              pointer={parsePointer(values.pointer)}
              size={values.size === "lg" ? "lg" : "md"}
              style={{ minHeight: 0, paddingBlock: 0 }}
              title={values.title}
            />
            <button
              className={cn(
                "absolute top-4 text-muted-foreground",
                textButton,
                codeLeft ? "right-5" : "left-5",
              )}
              data-close=""
              onClick={onClose}
              type="button"
            >
              Close
            </button>
            <p
              aria-live="polite"
              className="absolute inset-x-5 bottom-3 text-center font-mono text-[11px] text-muted-foreground"
            >
              {pressed}
            </p>
          </div>
          <div className="flex h-11 shrink-0 items-center gap-5 border-t border-(--color-border-subtle) px-5">
            <button
              aria-controls="prop-editor"
              aria-expanded={editing}
              className={cn(
                "relative flex items-center gap-2.5",
                textButton,
                editing ? "text-foreground" : "text-muted-foreground",
              )}
              onClick={() => onEditingChange(!editing)}
              type="button"
            >
              {editing ? "Done editing" : "Edit props"}
              <KeyCap>E</KeyCap>
            </button>
            {edited ? (
              <button
                className={`relative text-muted-foreground ${textButton}`}
                onClick={() => setValues(initial)}
                type="button"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
        {editing ? (
          <div className="min-w-0 sm:order-3 sm:col-span-2">
            <PropEditor entry={entry} framework={framework} onChange={update} values={values} />
          </div>
        ) : null}
        <CodePane
          className={cn(
            "max-sm:border-t",
            slide,
            codeLeft
              ? "sm:border-r sm:starting:-translate-x-full sm:in-data-[state=warm]:-translate-x-full"
              : "sm:border-l sm:starting:translate-x-full sm:in-data-[state=warm]:translate-x-full",
          )}
          code={code}
          framework={framework}
        />
      </div>
    </div>
  );
}
