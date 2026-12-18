"use client";

import { EmptyStateCycle } from "./empty-state-cycle";
import { firstEmptyState } from "../data/first-empty-state";
import type { EmptyStateName } from "@/core/components/packages/empty-state/types";

function loadStates() {
  return import("../data/empty-states").then((module) => module.emptyStates);
}

function stateLabel(index: number, name: EmptyStateName) {
  return `state ${String(index + 1).padStart(2, "0")} · ${name}`;
}

export function EmptyStateStage() {
  return <EmptyStateCycle first={firstEmptyState} label={stateLabel} load={loadStates} />;
}
