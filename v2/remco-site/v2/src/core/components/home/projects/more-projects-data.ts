import type { Href } from "@/types/semantics";

export type MoreProjectKind = "app" | "ui" | "npm" | "cli" | "ext";

export type MoreProject = {
  name: string;
  desc: string;
  kind: MoreProjectKind;
  github: Href;
  live?: Href;
};

export const moreProjects: readonly MoreProject[] = [
  {
    name: "Zentjes",
    desc: "Expense splitting app for tracking and settling shared costs.",
    kind: "app",
    github: "https://github.com/remcostoeten/zentjes",
    live: "https://zentjes.vercel.app",
  },
  {
    name: "Beautiful File Tree",
    desc: "Performant interactive file tree visualization component with syntax highlighting.",
    kind: "ui",
    github: "https://github.com/remcostoeten/Beautiful-interactive-file-tree",
    live: "https://beautiful-file-tree-v2.vercel.app",
  },
  {
    name: "Use shortcuts",
    desc: "An npm package for managing keyboard shortcuts in a chainable, fluent syntax.",
    kind: "npm",
    github: "https://github.com/remcostoeten/use-shortcut",
    live: "https://use-shortcuts.vercel.app/use-shortcut",
  },
  {
    name: "Turso DB Creator",
    desc: "CLI tool to auto-generate Turso/LibSQL databases and retrieve env credentials.",
    kind: "cli",
    github: "https://github.com/remcostoeten/Turso-db-creator-auto-retrieve-env-credentials",
  },
  {
    name: "CSS Theme Creator",
    desc: "Visually build CSS variable or Tailwind 3/4 config from an image.",
    kind: "app",
    github: "https://github.com/remcostoeten/theme-color-config-creator",
  },
  {
    name: "gh-select",
    desc: "GitHub CLI extension for interactive repo selection.",
    kind: "cli",
    github: "https://github.com/remcostoeten/gh-select",
  },
  {
    name: "OAuth App Automator",
    desc: "Automate GitHub and Google OAuth app creation from the CLI.",
    kind: "cli",
    github: "https://github.com/remcostoeten/automatic-oauth-github-creator",
  },
  {
    name: "btwfyi",
    desc: "Package for rendering a task list in dev environments with shared DB adapters.",
    kind: "npm",
    github: "https://github.com/remcostoeten/btwfyi",
  },
  {
    name: "Geolocation Manager",
    desc: "Smart geolocation browser spoofer with a React app and Chrome extension.",
    kind: "ext",
    github: "https://github.com/remcostoeten/geolocation-manager",
  },
  {
    name: "Fync",
    desc: "Unified API for GitHub, GitLab, Vercel, Spotify, Notion, npm and more.",
    kind: "npm",
    github: "https://github.com/remcostoeten/fync",
  },
  {
    name: "Servo",
    desc: "Terminal dev launcher with various project management options.",
    kind: "cli",
    github: "https://github.com/remcostoeten/servo",
  },
  {
    name: "Drizzleasy",
    desc: "Simplified Drizzle ORM utilities and helpers.",
    kind: "npm",
    github: "https://github.com/remcostoeten/drizzleasy",
  },
];
