import {
  CalendarIllustration,
  ProjectIllustration,
  RecordIllustration,
} from "@/core/components/packages/empty-state/illustrations";
import {
  ChimesIllustration,
  EnvelopeIllustration,
  FlipBoardIllustration,
  KeyCardIllustration,
  LensIllustration,
  LockIllustration,
  PipelineIllustration,
  QueryIllustration,
  TerminalIllustration,
  TilesIllustration,
  TokenIllustration,
  TrayIllustration,
} from "@/core/components/packages/empty-state/motion-illustrations";
import { firstEmptyState } from "./first-empty-state";
import type { EmptyState } from "./types";

export const emptyStates: readonly EmptyState[] = [
  firstEmptyState,
  {
    name: "projects",
    title: "Nothing here yet",
    description: "Start from scratch, or pick a template and skip the setup.",
    Illustration: ProjectIllustration,
  },
  {
    name: "records",
    title: "No records yet",
    description: "Connect a source or drop in a CSV and they show up here.",
    Illustration: RecordIllustration,
  },
  {
    name: "calendar",
    title: "Your week is wide open",
    description: "Events you create or accept will land here.",
    Illustration: CalendarIllustration,
  },
  {
    name: "messages",
    title: "No new messages",
    description: "Mentions, replies and review requests will land here first.",
    Illustration: TrayIllustration,
  },
  {
    name: "filters",
    title: "Nothing matched that",
    description: "Try fewer words, or clear a filter to widen the search.",
    Illustration: LensIllustration,
  },
  {
    name: "access-tokens",
    title: "No access tokens yet",
    description: "Create a token to call the API from your own code.",
    Illustration: TokenIllustration,
  },
  {
    name: "deployments",
    title: "Nothing deployed yet",
    description: "Push to main and the first build shows up here with its logs.",
    Illustration: TerminalIllustration,
  },
  {
    name: "notifications",
    title: "All quiet for now",
    description: "Mentions, replies and review requests will ring in here.",
    Illustration: ChimesIllustration,
  },
  {
    name: "query",
    title: "No matches found",
    description: "Try fewer words, or check the spelling of your search.",
    Illustration: QueryIllustration,
  },
  {
    name: "credentials",
    title: "No credentials saved",
    description: "Save a key to use it from your own scripts and servers.",
    Illustration: KeyCardIllustration,
  },
  {
    name: "releases",
    title: "Nothing has shipped yet",
    description: "Push to main and your first build shows up on this board.",
    Illustration: FlipBoardIllustration,
  },
  {
    name: "mail",
    title: "No unread mail",
    description: "New mail shows up here as it arrives.",
    Illustration: EnvelopeIllustration,
  },
  {
    name: "workspace-search",
    title: "No results for “q3 plan”",
    description: "Check the spelling, or search across all workspaces.",
    Illustration: TilesIllustration,
  },
  {
    name: "secrets",
    title: "No secrets stored yet",
    description: "Add a secret to share it with your deployments.",
    Illustration: LockIllustration,
  },
  {
    name: "pipeline",
    title: "No pipeline runs yet",
    description: "Push to main and the first run appears here.",
    Illustration: PipelineIllustration,
  },
];
