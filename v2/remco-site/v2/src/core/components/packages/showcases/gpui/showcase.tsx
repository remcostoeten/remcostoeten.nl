"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { EmptyState } from "@/core/components/packages/empty-state/empty-state";
import {
  ActivityIllustration,
  CalendarIllustration,
  ChartIllustration,
  CommentsIllustration,
  InboxIllustration,
  KeyIllustration,
  OfflineIllustration,
  ProjectIllustration,
  RecordIllustration,
  SearchIllustration,
  TrashIllustration,
  UploadIllustration,
} from "@/core/components/packages/empty-state/illustrations";
import { cn } from "@/core/components/packages/cn";
import { PackageCode } from "@/core/components/packages/code/highlight";
import {
  buildRust,
  codeName,
  configFor,
  defaultGpuiConfig,
  gpuiEntrances,
  gpuiLoops,
  gpuiScales,
  gpuiSizes,
  gpuiSpeeds,
  gpuiStates,
  type GpuiConfig,
} from "./states";

type Option<Value> = {
  label: string;
  value: Value;
};

type GroupProps<Value> = {
  label: string;
  options: readonly Option<Value>[];
  active: (value: Value) => boolean;
  onPick: (value: Value) => void;
};

const illustrations: Record<string, ReactNode> = {
  Records: <RecordIllustration />,
  Projects: <ProjectIllustration />,
  Search: <SearchIllustration />,
  Chart: <ChartIllustration />,
  Upload: <UploadIllustration />,
  Activity: <ActivityIllustration />,
  Inbox: <InboxIllustration />,
  Comments: <CommentsIllustration />,
  Offline: <OfflineIllustration />,
  Trash: <TrashIllustration />,
  Calendar: <CalendarIllustration />,
  Keyhole: <KeyIllustration variant="keyhole" />,
  KeyRing: <KeyIllustration variant="ring" />,
  KeyMatrix: <KeyIllustration variant="matrix" />,
};

const reactLoops = { Float: "float", Spread: "spread", Pulse: "pulse" } as const;
const reactEntrances = { Rise: "rise", Fade: "fade" } as const;
const reactSizes = { Md: "md", Lg: "lg" } as const;

const colors = {
  background: "var(--background)",
  foreground: "var(--foreground)",
  muted: "var(--muted-foreground)",
  border: "var(--border)",
  surface: "var(--background)",
};

const sizeOptions = gpuiSizes.map((value) => ({ label: value, value }));
const entranceOptions = [
  { label: "Off", value: null },
  ...gpuiEntrances.map((value) => ({ label: value, value })),
];
const loopOptions = [
  { label: "Off", value: null },
  ...gpuiLoops.map((value) => ({ label: value, value })),
];
const speedOptions = gpuiSpeeds.map((value) => ({ label: `${value}x`, value }));
const scaleOptions = gpuiScales.map((value) => ({ label: `${value}`, value }));
const partOptions = [
  { label: "Actions", value: "actions" },
  { label: "Link", value: "link" },
  { label: "Guides", value: "guides" },
] as const;
const textFields = [
  { key: "title", label: "Title" },
  { key: "description", label: "Description" },
  { key: "action", label: "Action label" },
] as const;

const chip =
  "rounded-sm border px-2 py-1 font-mono text-[11px] transition-colors duration-150 ease-out outline-none focus-visible:bg-muted focus-visible:text-foreground active:scale-[0.97]";
const chipOn = "border-foreground/40 bg-muted text-foreground";
const chipOff =
  "border-(--color-border-subtle) text-muted-foreground hover:bg-muted/40 hover:text-foreground";
const groupLabel = "font-mono text-[11px] text-muted-foreground";

function stay(event: { preventDefault: () => void }) {
  event.preventDefault();
}

function Group<Value>({ label, options, active, onPick }: GroupProps<Value>) {
  return (
    <div role="group" aria-label={label} className="space-y-1.5">
      <p className={groupLabel}>{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={active(option.value)}
            onClick={() => onPick(option.value)}
            className={cn(chip, active(option.value) ? chipOn : chipOff)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function GpuiShowcase() {
  const [config, setConfig] = useState(defaultGpuiConfig);
  const [replay, setReplay] = useState(0);
  const preview = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = preview.current;
    if (!node) return;
    const frame = requestAnimationFrame(() => {
      for (const animation of node.getAnimations({ subtree: true })) {
        if (animation instanceof CSSAnimation) animation.playbackRate = config.speed;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [config.speed, config.loop, config.state, replay]);

  function change(patch: Partial<GpuiConfig>) {
    setConfig((current) => ({ ...current, ...patch }));
    if ("entrance" in patch) setReplay((count) => count + 1);
  }

  return (
    <div className="space-y-5">
      <div role="group" aria-label="Illustration" className="flex flex-wrap gap-1.5">
        {gpuiStates.map((item) => (
          <button
            key={item.illustration}
            type="button"
            aria-pressed={item === config.state}
            onClick={() =>
              setConfig((current) => ({
                ...current,
                ...configFor(item),
                size: current.size,
                entrance: current.entrance,
                loop: current.loop,
                speed: current.speed,
                scale: current.scale,
                actions: current.actions,
                link: current.link,
                guides: current.guides,
              }))
            }
            className={cn(chip, item === config.state ? chipOn : chipOff)}
          >
            {item.illustration}
          </button>
        ))}
      </div>
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <Group
          label=".size"
          options={sizeOptions}
          active={(value) => value === config.size}
          onPick={(size) => change({ size })}
        />
        <Group
          label=".entrance"
          options={entranceOptions}
          active={(value) => value === config.entrance}
          onPick={(entrance) => change({ entrance })}
        />
        <Group
          label=".looping"
          options={loopOptions}
          active={(value) => value === config.loop}
          onPick={(loop) => change({ loop })}
        />
        <Group
          label=".loop_speed"
          options={speedOptions}
          active={(value) => value === config.speed}
          onPick={(speed) => change({ speed })}
        />
        <Group
          label=".illustration_scale"
          options={scaleOptions}
          active={(value) => value === config.scale}
          onPick={(scale) => change({ scale })}
        />
        <Group
          label="Parts"
          options={partOptions}
          active={(value) => config[value]}
          onPick={(value) => change({ [value]: !config[value] })}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {textFields.map((field) => (
          <label key={field.key} className="space-y-1.5">
            <span className={groupLabel}>{field.label}</span>
            <input
              autoComplete="off"
              value={config[field.key]}
              onChange={(event) => change({ [field.key]: event.target.value })}
              className="w-full rounded-sm border border-(--color-border-subtle) bg-transparent px-2 py-1.5 text-xs text-foreground outline-none transition-colors duration-150 focus:border-foreground/40"
            />
          </label>
        ))}
      </div>
      <div ref={preview} className="border border-(--color-border-subtle) bg-background">
        <EmptyState
          key={`${config.state.illustration}-${replay}`}
          title={config.title}
          description={config.description}
          illustration={
            <div style={{ zoom: config.scale }}>{illustrations[config.state.illustration]}</div>
          }
          headingLevel="h3"
          colors={colors}
          size={reactSizes[config.size]}
          animated={config.entrance ? reactEntrances[config.entrance] : false}
          loop={config.loop ? reactLoops[config.loop] : false}
          actions={
            config.actions
              ? [
                  { id: "primary", label: config.action },
                  {
                    id: "secondary",
                    label: "Import",
                    variant: "secondary",
                  },
                ]
              : undefined
          }
          link={
            config.link
              ? {
                  label: "Learn more",
                  href: "#preview",
                  onClick: stay,
                }
              : undefined
          }
          guidesTitle={config.guides ? "Quick starts" : undefined}
          guides={
            config.guides
              ? [
                  {
                    id: "import",
                    label: "Import a repository",
                    href: "#preview",
                    onClick: stay,
                  },
                  {
                    id: "cli",
                    label: "Deploy from the CLI",
                    href: "#preview",
                    onClick: stay,
                  },
                ]
              : undefined
          }
        />
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setReplay((count) => count + 1)}
          className={cn(chip, chipOff)}
        >
          Replay entrance
        </button>
      </div>
      <PackageCode fileName={codeName(config)} code={buildRust(config)} />
    </div>
  );
}
