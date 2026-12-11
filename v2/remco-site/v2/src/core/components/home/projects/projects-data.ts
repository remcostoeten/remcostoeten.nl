import type { Hex, Href, Weeks } from "@/types/semantics";

export type ProjectWidget = "analytics" | "capture";

export type ProjectBadge = "alpha" | "beta" | "sdk";

export type ProjectShot = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  badge: ProjectBadge;
  desc: string;
  commits: string;
  extra: readonly [value: string, label: string];
  url: string;
  href: Href;
  github: Href;
  accent: Hex;
  stack: readonly string[];
  weeks: Weeks;
  shot: ProjectShot;
  widget?: ProjectWidget;
};

export const projects: readonly Project[] = [
  {
    slug: "skriuw",
    title: "Skriuw",
    tagline: "Notes app for six platforms",
    badge: "beta",
    desc: "The most performant personal notes app you'll find for web, Apple, Windows, Linux, iOS and Android.",
    commits: "1,684",
    extra: ["5.7K", "downloads"],
    url: "skriuw.com",
    href: "https://skriuw.com/app",
    github: "https://github.com/remcostoeten/skriuw",
    accent: "#d6d3d1",
    stack: ["Tauri", "Rust", "React", "WebAssembly", "Expo"],
    shot: {
      src: "/projects/skriuw.webp",
      width: 840,
      height: 525,
      alt: "Skriuw with a welcome note open, the folder tree on the left and a board of book notes",
    },
    weeks: [
      8, 40, 7, 21, 3, 22, 2, 11, 35, 10, 1, 32, 0, 9, 0, 0, 0, 0, 3, 0, 16, 11, 41, 16, 5, 22, 20,
      29, 97, 93, 37, 206, 89, 23, 46, 45, 23, 6, 11, 30, 47, 20, 11, 11, 14, 3, 5, 40, 5, 7, 15,
      13,
    ],
  },
  {
    slug: "dora",
    title: "Dora",
    tagline: "Multi database editor",
    badge: "beta",
    desc: "A cross platform multi database editor. Completely free, yet feature rich.",
    commits: "763",
    extra: ["7.9K", "downloads"],
    url: "doradb.app",
    href: "https://doradb.app/app",
    github: "https://github.com/remcostoeten/dora",
    accent: "#d6d3d1",
    stack: ["Rust", "Tauri", "React", "Go"],
    shot: {
      src: "/projects/dora.webp",
      width: 840,
      height: 525,
      alt: "Dora showing the customers table of a demo database",
    },
    weeks: [
      9, 0, 12, 13, 31, 16, 12, 13, 15, 3, 3, 0, 0, 0, 0, 0, 5, 1, 28, 11, 3, 24, 38, 20, 45, 15,
      82, 29, 19, 16, 13, 5, 31, 1, 0, 2, 16, 2, 0, 14, 4, 0, 3, 0, 8, 0, 17, 2, 39, 4, 8, 12,
    ],
  },
  {
    slug: "spoar",
    title: "Spoar - Analytics",
    tagline: "Self hosted privacy analytics",
    badge: "sdk",
    desc: "Self hosted privacy analytics, with an ingestion API and a full consumer SDK.",
    commits: "358",
    extra: ["687", "weekly downloads"],
    url: "analytics.remcostoeten.nl",
    href: "https://analytics.remcostoeten.nl",
    github: "https://github.com/remcostoeten/analytics",
    accent: "#d6d3d1",
    widget: "analytics",
    stack: ["React", "TypeScript", "ElysiaJS", "Bun", "PostgreSQL"],
    shot: {
      src: "/projects/spoar.webp",
      width: 840,
      height: 525,
      alt: "Spoar query editor with a SQL query, its result rows and a live tail terminal",
    },
    weeks: [
      0, 0, 0, 0, 0, 0, 0, 0, 8, 8, 0, 0, 0, 0, 0, 0, 0, 17, 12, 11, 0, 0, 0, 0, 16, 0, 0, 0, 0, 2,
      3, 28, 9, 0, 0, 3, 3, 0, 0, 0, 0, 59, 49, 28, 16, 8, 17, 6, 1, 17, 0, 24,
    ],
  },
  {
    slug: "kiekje",
    title: "Kiekje",
    tagline: "Screenshot tray app for Linux",
    badge: "alpha",
    desc: "A screenshot tray app for Linux. It freezes the screen the moment you press the key, lets you pick a region, then copies, saves and keeps it in a gallery.",
    commits: "105",
    extra: ["13", "alpha releases"],
    url: "remcostoeten.github.io/kiekje",
    href: "https://remcostoeten.github.io/kiekje/",
    github: "https://github.com/remcostoeten/kiekje",
    accent: "#d6d3d1",
    widget: "capture",
    stack: ["Rust", "GTK 4", "Wayland", "D-Bus"],
    shot: {
      src: "/projects/kiekje.webp",
      width: 840,
      height: 525,
      alt: "Kiekje gallery of captures next to the annotation editor",
    },
    weeks: [
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 45, 25, 11, 6, 5, 13, 0, 0, 0, 0,
    ],
  },
];
