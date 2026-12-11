import type { Href } from "@/types/semantics";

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
  commits: string;
  href: Href;
  github: Href;
  shot: ProjectShot;
};

export const projects: readonly Project[] = [
  {
    slug: "skriuw",
    title: "Skriuw",
    tagline: "Notes app for six platforms",
    badge: "beta",
    commits: "1,684",
    href: "https://skriuw.com/app",
    github: "https://github.com/remcostoeten/skriuw",
    shot: {
      src: "/projects/skriuw.webp",
      width: 840,
      height: 525,
      alt: "Skriuw with a welcome note open, the folder tree on the left and a board of book notes",
    },
  },
  {
    slug: "dora",
    title: "Dora",
    tagline: "Multi database editor",
    badge: "beta",
    commits: "763",
    href: "https://doradb.app/app",
    github: "https://github.com/remcostoeten/dora",
    shot: {
      src: "/projects/dora.webp",
      width: 840,
      height: 525,
      alt: "Dora showing the customers table of a demo database",
    },
  },
  {
    slug: "spoar",
    title: "Spoar - Analytics",
    tagline: "Self hosted privacy analytics",
    badge: "sdk",
    commits: "358",
    href: "https://analytics.remcostoeten.nl",
    github: "https://github.com/remcostoeten/analytics",
    shot: {
      src: "/projects/spoar.webp",
      width: 840,
      height: 525,
      alt: "Spoar query editor with a SQL query, its result rows and a live tail terminal",
    },
  },
  {
    slug: "kiekje",
    title: "Kiekje",
    tagline: "Screenshot tray app for Linux",
    badge: "alpha",
    commits: "105",
    href: "https://remcostoeten.github.io/kiekje/",
    github: "https://github.com/remcostoeten/kiekje",
    shot: {
      src: "/projects/kiekje.webp",
      width: 840,
      height: 525,
      alt: "Kiekje gallery of captures next to the annotation editor",
    },
  },
];
