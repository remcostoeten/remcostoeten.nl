import type { ReactNode } from "react";
import {
  BookOpen,
  FileText,
  Kanban,
  LayoutTemplate,
  Plug,
  Plus,
  Timer,
  Upload,
} from "lucide-react";
import {
  ActivityIllustration,
  BuildingIcon,
  CalendarIllustration,
  ChartIllustration,
  CommentsIllustration,
  FolderIcon,
  IconStack,
  InboxIllustration,
  KeyIllustration,
  keyIllustrationVariants,
  OfflineIllustration,
  ProjectIllustration,
  RecordIllustration,
  SearchIllustration,
  TrashIllustration,
  UploadIllustration,
  type KeyIllustrationVariant,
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

export type DemoAction = {
  id: string;
  call: string;
  variant?: "primary" | "secondary";
  icon?: ReactNode;
};

export type DemoGuide = {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
};

export type DemoValues = {
  title: string;
  description: string;
  primaryLabel: string;
  secondaryLabel: string;
  linkTopic: string;
  variant: string;
  showActions: boolean;
  showGuides: boolean;
  showLink: boolean;
  animated: string;
  pointer: string;
  loop: string;
};

export type DemoEntry = {
  id: string;
  name: string;
  summary: string;
  imports: readonly string[];
  source?: "motion-illustrations";
  illustration: (variant: string) => ReactNode;
  illustrationCode: (variant: string) => string;
  variants?: readonly string[];
  size?: "lg";
  loopKind: "variant" | "toggle";
  actions: readonly DemoAction[];
  guides?: { title: string; items: readonly DemoGuide[] };
  link?: { href: string };
  defaults: DemoValues;
};

const iconClass = "size-4";

const baseValues = {
  primaryLabel: "",
  secondaryLabel: "",
  linkTopic: "",
  variant: "",
  showActions: false,
  showGuides: false,
  showLink: false,
  animated: "off",
  pointer: "tilt",
  loop: "on",
} satisfies Partial<DemoValues>;

function simple(
  id: string,
  name: string,
  summary: string,
  illustrationName: string,
  illustration: ReactNode,
  action: DemoAction,
  copy: Pick<DemoValues, "title" | "description" | "primaryLabel">,
  overrides: Partial<DemoValues> = {},
): DemoEntry {
  return {
    id,
    name,
    summary,
    imports: [illustrationName],
    illustration: () => illustration,
    illustrationCode: () => `<${illustrationName} />`,
    loopKind: "toggle",
    actions: [action],
    defaults: { ...baseValues, ...copy, ...overrides },
  };
}

function animated(...args: Parameters<typeof simple>): DemoEntry {
  return { ...simple(...args), source: "motion-illustrations" };
}

function parseKeyVariant(value: string): KeyIllustrationVariant {
  return keyIllustrationVariants.find((variant) => variant === value) ?? "keyhole";
}

export const demoEntries: readonly DemoEntry[] = [
  {
    id: "organizations",
    name: "Organizations",
    summary: "A feature to enable",
    imports: ["IconStack", "BuildingIcon"],
    illustration: () => <IconStack icon={<BuildingIcon />} />,
    illustrationCode: () => "<IconStack icon={<BuildingIcon />} />",
    loopKind: "variant",
    actions: [{ id: "enable", call: "enableOrganizations" }],
    link: { href: "/docs/organizations" },
    defaults: {
      ...baseValues,
      title: "Enable organizations",
      description: "Let users create organizations, manage members and control access with roles.",
      primaryLabel: "Enable organizations",
      linkTopic: "Organizations",
      showLink: true,
      loop: "float",
    },
  },
  animated(
    "access-tokens",
    "Access tokens",
    "Nothing issued yet",
    "TokenIllustration",
    <TokenIllustration />,
    { id: "create", call: "createToken" },
    {
      title: "No access tokens yet",
      description: "Create a token to call the API from your own code.",
      primaryLabel: "Create token",
    },
  ),
  simple(
    "activity",
    "Activity log",
    "Nothing happened yet",
    "ActivityIllustration",
    <ActivityIllustration />,
    { id: "refresh", call: "refresh", variant: "secondary" },
    {
      title: "No activity yet",
      description: "Events show up here as your team makes changes.",
      primaryLabel: "Refresh",
    },
  ),
  simple(
    "analytics",
    "Analytics",
    "No data to chart",
    "ChartIllustration",
    <ChartIllustration />,
    { id: "setup", call: "openSetupGuide", variant: "secondary" },
    {
      title: "No data yet",
      description: "Charts appear here once the first events arrive.",
      primaryLabel: "View setup guide",
    },
  ),
  {
    id: "api-keys",
    name: "API keys",
    summary: "Nothing issued yet",
    imports: ["KeyIllustration"],
    illustration: (variant) => <KeyIllustration variant={parseKeyVariant(variant)} />,
    illustrationCode: (variant) =>
      parseKeyVariant(variant) === "keyhole"
        ? "<KeyIllustration />"
        : `<KeyIllustration variant="${variant}" />`,
    variants: keyIllustrationVariants,
    loopKind: "toggle",
    actions: [{ id: "create", call: "createKey" }],
    defaults: {
      ...baseValues,
      title: "No API keys yet",
      description: "Create a key to authenticate requests to the API.",
      primaryLabel: "Create key",
      variant: "keyhole",
    },
  },
  simple(
    "calendar",
    "Calendar",
    "Nothing scheduled",
    "CalendarIllustration",
    <CalendarIllustration />,
    { id: "create", call: "createEvent" },
    {
      title: "Nothing scheduled",
      description: "Events you create or accept appear on your calendar.",
      primaryLabel: "New event",
    },
    { animated: "rise" },
  ),
  simple(
    "comments",
    "Comments",
    "No discussion yet",
    "CommentsIllustration",
    <CommentsIllustration />,
    { id: "comment", call: "writeComment" },
    {
      title: "No comments yet",
      description: "Start the conversation with the first comment.",
      primaryLabel: "Write a comment",
    },
  ),
  animated(
    "credentials",
    "Credentials",
    "Nothing saved yet",
    "KeyCardIllustration",
    <KeyCardIllustration />,
    { id: "save", call: "saveKey" },
    {
      title: "No credentials saved",
      description: "Save a key to use it from your own scripts and servers.",
      primaryLabel: "Save key",
    },
  ),
  animated(
    "deployments",
    "Deployments",
    "No builds yet",
    "TerminalIllustration",
    <TerminalIllustration />,
    { id: "docs", call: "openDeployGuide", variant: "secondary" },
    {
      title: "Nothing deployed yet",
      description: "Push to main and the first build shows up here with its logs.",
      primaryLabel: "Read deploy guide",
    },
  ),
  {
    id: "file-sources",
    name: "File sources",
    summary: "Nothing linked yet",
    imports: ["IconStack", "FolderIcon"],
    illustration: () => <IconStack icon={<FolderIcon />} />,
    illustrationCode: () => "<IconStack icon={<FolderIcon />} />",
    loopKind: "variant",
    actions: [{ id: "link", call: "linkStorage" }],
    defaults: {
      ...baseValues,
      title: "No file sources are linked",
      description: "Link a storage workspace to start receiving files.",
      primaryLabel: "Link storage",
      showActions: false,
      loop: "float",
    },
  },
  animated(
    "filters",
    "Filtered list",
    "Filters hide everything",
    "LensIllustration",
    <LensIllustration />,
    { id: "clear", call: "clearFilters", variant: "secondary" },
    {
      title: "Nothing matched that",
      description: "Try fewer words, or clear a filter to widen the search.",
      primaryLabel: "Clear filters",
    },
  ),
  simple(
    "inbox",
    "Inbox",
    "All caught up",
    "InboxIllustration",
    <InboxIllustration />,
    { id: "settings", call: "openSettings", variant: "secondary" },
    {
      title: "You're all caught up",
      description: "New notifications will land here.",
      primaryLabel: "Notification settings",
    },
  ),
  animated(
    "mail",
    "Mail",
    "Everything read",
    "EnvelopeIllustration",
    <EnvelopeIllustration />,
    { id: "compose", call: "composeMail" },
    {
      title: "No unread mail",
      description: "New mail shows up here as it arrives.",
      primaryLabel: "Write mail",
    },
  ),
  animated(
    "messages",
    "Messages",
    "No one wrote yet",
    "TrayIllustration",
    <TrayIllustration />,
    { id: "invite", call: "inviteTeam", variant: "secondary" },
    {
      title: "No new messages",
      description: "Mentions, replies and review requests will land here first.",
      primaryLabel: "Invite your team",
    },
  ),
  animated(
    "notifications",
    "Notifications",
    "Nothing to report",
    "ChimesIllustration",
    <ChimesIllustration />,
    { id: "settings", call: "openSettings", variant: "secondary" },
    {
      title: "All quiet for now",
      description: "Mentions, replies and review requests will ring in here.",
      primaryLabel: "Notification settings",
    },
  ),
  simple(
    "offline",
    "Offline",
    "Connection lost",
    "OfflineIllustration",
    <OfflineIllustration />,
    { id: "retry", call: "retry", variant: "secondary" },
    {
      title: "You're offline",
      description: "Check your connection. Changes sync when you're back online.",
      primaryLabel: "Try again",
    },
  ),
  animated(
    "pipeline",
    "Pipeline",
    "No runs yet",
    "PipelineIllustration",
    <PipelineIllustration />,
    { id: "run", call: "runPipeline" },
    {
      title: "No pipeline runs yet",
      description: "Push to main and the first run appears here.",
      primaryLabel: "Run pipeline",
    },
  ),
  {
    id: "projects",
    name: "Projects",
    summary: "A workspace to start",
    imports: ["ProjectIllustration"],
    illustration: () => <ProjectIllustration />,
    illustrationCode: () => "<ProjectIllustration />",
    size: "lg",
    loopKind: "variant",
    actions: [
      {
        id: "new",
        call: "createProject",
        icon: <Plus className={iconClass} />,
      },
      {
        id: "templates",
        call: "openTemplates",
        variant: "secondary",
        icon: <LayoutTemplate className={iconClass} />,
      },
    ],
    guides: {
      title: "Quick starts",
      items: [
        {
          id: "board",
          label: "Task board",
          href: "/templates/task-board",
          icon: <Kanban className={iconClass} />,
        },
        {
          id: "sprint",
          label: "Sprint tracker",
          href: "/templates/sprint-tracker",
          icon: <Timer className={iconClass} />,
        },
      ],
    },
    defaults: {
      ...baseValues,
      title: "No projects to show",
      description: "Create a project or start from a template.",
      primaryLabel: "New project",
      secondaryLabel: "Explore templates",
      loop: "float",
    },
  },
  animated(
    "query",
    "Query",
    "No rows returned",
    "QueryIllustration",
    <QueryIllustration />,
    { id: "edit", call: "editQuery", variant: "secondary" },
    {
      title: "No matches found",
      description: "Try fewer words, or check the spelling of your search.",
      primaryLabel: "Edit search",
    },
  ),
  {
    id: "records",
    name: "Records",
    summary: "An empty collection",
    imports: ["RecordIllustration"],
    illustration: () => <RecordIllustration />,
    illustrationCode: () => "<RecordIllustration />",
    size: "lg",
    loopKind: "variant",
    actions: [
      {
        id: "connect",
        call: "connectSource",
        icon: <Plug className={iconClass} />,
      },
      {
        id: "upload",
        call: "uploadCsv",
        variant: "secondary",
        icon: <Upload className={iconClass} />,
      },
    ],
    guides: {
      title: "Quick guides",
      items: [
        {
          id: "records",
          label: "Usage example",
          href: "/docs/usage",
          icon: <BookOpen className={iconClass} />,
        },
        {
          id: "csv",
          label: "Component source",
          href: "/docs/component",
          icon: <FileText className={iconClass} />,
        },
      ],
    },
    defaults: {
      ...baseValues,
      title: "Your record space is empty",
      description: "Connect a source or upload a CSV to add your first records.",
      primaryLabel: "Connect source",
      secondaryLabel: "Upload CSV",
      loop: "float",
    },
  },
  animated(
    "releases",
    "Releases",
    "Nothing shipped",
    "FlipBoardIllustration",
    <FlipBoardIllustration />,
    { id: "draft", call: "draftRelease" },
    {
      title: "Nothing has shipped yet",
      description: "Push to main and your first build shows up on this board.",
      primaryLabel: "Draft release",
    },
  ),
  simple(
    "search",
    "Search results",
    "Nothing matched",
    "SearchIllustration",
    <SearchIllustration />,
    { id: "clear", call: "clearFilters", variant: "secondary" },
    {
      title: "No results found",
      description: "Try a different search term or clear the filters.",
      primaryLabel: "Clear filters",
    },
  ),
  animated(
    "secrets",
    "Secrets",
    "Nothing stored yet",
    "LockIllustration",
    <LockIllustration />,
    { id: "add", call: "addSecret" },
    {
      title: "No secrets stored yet",
      description: "Add a secret to share it with your deployments.",
      primaryLabel: "Add secret",
    },
  ),
  simple(
    "trash",
    "Trash",
    "Nothing deleted",
    "TrashIllustration",
    <TrashIllustration />,
    { id: "back", call: "goBack", variant: "secondary" },
    {
      title: "Trash is empty",
      description: "Deleted items stay here for 30 days.",
      primaryLabel: "Back to files",
    },
  ),
  simple(
    "uploads",
    "Uploads",
    "A place to drop files",
    "UploadIllustration",
    <UploadIllustration />,
    { id: "browse", call: "openFilePicker", variant: "primary" },
    {
      title: "No files uploaded",
      description: "Drop files here or browse to upload.",
      primaryLabel: "Browse files",
    },
  ),
  animated(
    "workspace-search",
    "Workspace search",
    "A query without hits",
    "TilesIllustration",
    <TilesIllustration />,
    { id: "all", call: "searchEverywhere", variant: "secondary" },
    {
      title: "No results for “q3 plan”",
      description: "Check the spelling, or search across all workspaces.",
      primaryLabel: "Search all workspaces",
    },
  ),
];
