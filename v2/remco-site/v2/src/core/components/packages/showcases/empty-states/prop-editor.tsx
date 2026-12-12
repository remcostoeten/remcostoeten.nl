"use client";

import { useId } from "react";
import { cn } from "@/core/components/packages/cn";
import type { DemoEntry, DemoValues } from "./entries";
import type { Framework } from "./framework";
import {
  entranceOptions,
  loopOptions,
  pointerOptions,
  rustEntranceOptions,
  scaleOptions,
  sizeOptions,
  speedOptions,
} from "./usage";

type TextKey = "title" | "description" | "primaryLabel" | "secondaryLabel" | "linkTopic";

type ChoiceKey = "animated" | "pointer" | "loop" | "size" | "speed" | "scale";

type ToggleKey = "showActions" | "showLink" | "showGuides";

type Props = {
  framework: Framework;
  entry: DemoEntry;
  values: DemoValues;
  onChange: (key: keyof DemoValues, value: string | boolean) => void;
};

type ChoiceProps = {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
};

const toggleOptions = ["off", "on"] as const;

const rowClass = "grid grid-cols-[96px_minmax(0,1fr)] items-center gap-x-4";

function textFields(entry: DemoEntry, values: DemoValues): { key: TextKey; label: string }[] {
  const two = entry.actions.length > 1;
  return [
    { key: "title", label: "Title" },
    { key: "description", label: "Description" },
    ...(values.showActions
      ? [{ key: "primaryLabel", label: two ? "First button" : "Button" } as const]
      : []),
    ...(values.showActions && two
      ? [{ key: "secondaryLabel", label: "Second button" } as const]
      : []),
    ...(entry.link && values.showLink ? [{ key: "linkTopic", label: "Link topic" } as const] : []),
  ];
}

function choices(
  framework: Framework,
  entry: DemoEntry,
): { key: ChoiceKey; label: string; options: readonly string[] }[] {
  return [
    {
      key: "animated",
      label: "Entrance",
      options: framework === "gpui" ? rustEntranceOptions : entranceOptions,
    },
    {
      key: "loop",
      label: "Loop",
      options: entry.loopKind === "variant" ? loopOptions : toggleOptions,
    },
    ...(framework === "gpui"
      ? [
          { key: "speed", label: "Loop speed", options: speedOptions } as const,
          { key: "size", label: "Size", options: sizeOptions } as const,
          { key: "scale", label: "Scale", options: scaleOptions } as const,
        ]
      : [{ key: "pointer", label: "Pointer", options: pointerOptions } as const]),
  ];
}

function toggles(entry: DemoEntry): { key: ToggleKey; label: string }[] {
  return [
    { key: "showActions", label: entry.actions.length > 1 ? "Buttons" : "Button" },
    ...(entry.link ? [{ key: "showLink", label: "Link" } as const] : []),
    ...(entry.guides ? [{ key: "showGuides", label: "Guides" } as const] : []),
  ];
}

function Choice({ label, options, value, onChange }: ChoiceProps) {
  return (
    <div aria-label={label} className={rowClass} role="group">
      <span className="text-muted-foreground">{label}</span>
      <div className="-ml-2 flex flex-wrap pointer-coarse:-ml-3">
        {options.map((option) => (
          <button
            aria-pressed={option === value}
            className={cn(
              "h-7 cursor-pointer rounded-sm px-2 pointer-coarse:h-9 pointer-coarse:px-3 outline-none transition-colors duration-150 ease-out",
              option === value
                ? "bg-foreground/8 text-foreground focus-visible:bg-foreground/14"
                : "text-muted-foreground hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground",
            )}
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PropEditor({ framework, entry, values, onChange }: Props) {
  const id = useId();

  return (
    <div
      className="grid gap-y-2 border-t border-(--color-border-subtle) px-6 py-5 font-mono text-[11px] transition-opacity duration-150 ease-out starting:opacity-0"
      id="prop-editor"
    >
      {textFields(entry, values).map(({ key, label }) => (
        <div className={rowClass} key={key}>
          <label className="text-muted-foreground" htmlFor={`${id}-${key}`}>
            {label}
          </label>
          <input
            autoComplete="off"
            className="-ml-2 h-7 min-w-0 rounded-sm bg-foreground/5 px-2 font-sans text-[13px] pointer-coarse:h-9 pointer-coarse:text-base text-foreground outline-none transition-colors duration-150 ease-out hover:bg-foreground/8 focus:bg-foreground/10"
            id={`${id}-${key}`}
            onChange={(event) => onChange(key, event.target.value)}
            value={values[key]}
          />
        </div>
      ))}
      {toggles(entry).map(({ key, label }) => (
        <Choice
          key={key}
          label={`Show ${label.toLowerCase()}`}
          onChange={(value) => onChange(key, value === "on")}
          options={toggleOptions}
          value={values[key] ? "on" : "off"}
        />
      ))}
      {choices(framework, entry).map(({ key, label, options }) => (
        <Choice
          key={key}
          label={label}
          onChange={(value) => onChange(key, value)}
          options={options}
          value={values[key]}
        />
      ))}
    </div>
  );
}
