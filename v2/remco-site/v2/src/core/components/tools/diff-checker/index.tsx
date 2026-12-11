"use client";

import { confirmStep } from "@/core/components/tools/shared/confirm-step";
import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Eraser } from "lucide-react";
import { toast } from "@/core/components/tools/ui/toast";
import { Button } from "@/core/components/tools/ui/button";
import { useLocalStorage } from "../hooks/use-local-storage";
import { DiffCheckerSkeleton } from "../components/tool-skeletons";
import { DiffOutput } from "./components/diff-output";
import { TextPanel } from "./components/text-panel";
import { readDiffHandoff } from "./utils/handoff";

export default function DiffCheckerTool() {
  const [left, setLeft, leftHydrated] = useLocalStorage("misc-tools:diff-checker:left", "");
  const [right, setRight, rightHydrated] = useLocalStorage("misc-tools:diff-checker:right", "");
  const [labels, setLabels] = useState({ left: "Original", right: "Changed" });
  const consumedHandoff = useRef(false);

  useEffect(() => {
    if (consumedHandoff.current) return;
    if (!leftHydrated || !rightHydrated) return;
    consumedHandoff.current = true;
    const handoff = readDiffHandoff();
    if (!handoff) return;
    setLeft(handoff.left);
    setRight(handoff.right);
    setLabels({ left: handoff.leftLabel, right: handoff.rightLabel });
    toast.success("Loaded comparison from Find & Replace");
  }, [leftHydrated, rightHydrated, setLeft, setRight]);

  if (!leftHydrated || !rightHydrated) {
    return <DiffCheckerSkeleton />;
  }

  function swap() {
    setLeft(right);
    setRight(left);
    setLabels((current) => ({ left: current.right, right: current.left }));
    toast.success("Sides swapped");
  }

  function clearAll() {
    if (left === "" && right === "") return;
    if (!confirmStep("clear-both", "Clear both sides?")) return;
    setLeft("");
    setRight("");
    toast.success("Cleared");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-end gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
          onClick={swap}
        >
          <ArrowLeftRight aria-hidden className="size-3.5" />
          Swap sides
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-red-400"
          onClick={clearAll}
        >
          <Eraser aria-hidden className="size-3.5" />
          Clear
        </Button>
      </div>

      <div className="grid grid-cols-1 divide-y divide-(--color-border-subtle) border border-(--color-border-subtle) bg-(--color-card-bg) @3xl:grid-cols-2 @3xl:divide-x @3xl:divide-y-0">
        <TextPanel label={labels.left} value={left} onChange={setLeft} />
        <TextPanel label={labels.right} value={right} onChange={setRight} />
      </div>

      <DiffOutput
        leftText={left}
        rightText={right}
        leftLabel={labels.left}
        rightLabel={labels.right}
      />
    </div>
  );
}
