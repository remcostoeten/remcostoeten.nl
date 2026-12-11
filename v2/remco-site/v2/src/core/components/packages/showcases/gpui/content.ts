export const gpuiPage = {
  slug: "gpui-empty-states",
  path: "/packages/gpui-empty-states",
  title: "GPUI Empty State Component for Rust",
  description:
    "gpui-empty-states is a Rust crate with an empty state element for GPUI apps: 14 isometric illustrations, actions, guides, themes and looping animation.",
  keywords: [
    "GPUI",
    "GPUI components",
    "GPUI empty state",
    "GPUI component library",
    "GPUI crate",
    "GPUI examples",
    "GPUI animation",
    "GPUI SVG",
    "GPUI WASM",
    "GPUI in the browser",
    "GPUI WebAssembly",
    "Rust GUI components",
    "Rust empty state",
    "Rust desktop app UI",
    "gpui-empty-states",
    "gpui-component",
    "gpui-kit",
    "Zed GPUI",
    "Zed UI framework",
    "Remco Stoeten",
  ],
  image: "/gpui-empty-states/gpui-empty-states-og.png",
  updatedAt: "2026-11-21",
} as const;

export const gpuiApi = [
  {
    name: "EmptyState::new(id, title)",
    description: "Creates the element. It implements RenderOnce, so it goes anywhere a div goes.",
  },
  {
    name: ".illustration(Illustration)",
    description:
      "Picks one of the 14 illustrations. Without it the empty state is text and actions only.",
  },
  {
    name: ".size(EmptyStateSize)",
    description: "Md is the compact size for a panel or a list. Lg is the full-page size.",
  },
  {
    name: ".action(EmptyStateAction)",
    description:
      "Adds a primary or secondary button with an optional icon and an on_click handler.",
  },
  {
    name: ".link(EmptyStateLink)",
    description: "Adds one help link under the actions.",
  },
  {
    name: ".guides([EmptyStateGuide])",
    description: "Adds a row of quick guides under a title set with guides_title.",
  },
  {
    name: ".animated(bool)",
    description: "Fades and lifts each part in, one after another, 40ms apart.",
  },
  {
    name: ".entrance(EmptyStateEntrance)",
    description:
      "Picks the entrance: Rise fades and lifts each part, Fade brings it in where it stands.",
  },
  {
    name: ".looping(IllustrationLoop)",
    description:
      "Keeps the illustration moving with Float, Spread or Pulse. It stays still when the system asks for reduced motion.",
  },
  {
    name: ".loop_speed(f32)",
    description: "Plays the loop faster or slower. 2.0 is twice as fast, 0.5 half as fast.",
  },
  {
    name: ".illustration_scale(f32)",
    description: "Draws the illustration larger or smaller than its own size.",
  },
  {
    name: "Artwork::new(id, Illustration)",
    description:
      "Draws an illustration on its own, for a thumbnail or a card, with the same colors, loops and scale.",
  },
  {
    name: ".colors(EmptyStateColors)",
    description:
      "Sets background, foreground, muted, border and surface. The default follows the window appearance.",
  },
] as const;

export const gpuiFaq = [
  {
    question: "What is GPUI?",
    answer:
      "GPUI is the GPU-accelerated UI framework for Rust that the Zed editor is built on. It renders with the graphics card and lays elements out with a flexbox and grid model that reads like Tailwind.",
  },
  {
    question: "How do I add an empty state to a GPUI app?",
    answer:
      "Add the gpui-empty-states crate, build an EmptyState with a title, a description and an illustration, and return it from render like any other element. Actions, a help link and quick guides are optional builder calls.",
  },
  {
    question: "Which GPUI version does gpui-empty-states support?",
    answer:
      "It depends on gpui-pre 0.3.10, the GPUI release that gpui-kit and gpui-component 0.8 use. An app on another GPUI version would compile two copies of GPUI, and elements from one do not mix with the other.",
  },
  {
    question: "Does it need an AssetSource or image files?",
    answer:
      "No. The illustrations are compiled into the crate as SVG templates and recolored from your palette when they render, so there are no asset files to ship and no AssetSource to register.",
  },
  {
    question: "Can I use it with gpui-component or gpui-kit?",
    answer:
      "Yes. EmptyState is a plain GPUI element and takes children, so buttons from gpui-component or gpui-kit sit in the action row next to the built-in ones.",
  },
  {
    question: "Can GPUI run in the browser?",
    answer:
      "Yes. GPUI has a web platform that compiles to WebAssembly and draws on a canvas with WebGPU, falling back to WebGL2. The editor on this page is the editor feature of this crate built for wasm32-unknown-unknown, so it is the same Rust that draws the native window. A browser build has no system fonts, so the app loads its own.",
  },
  {
    question: "Is there an editor or playground for gpui-empty-states?",
    answer:
      "Yes. The crate ships an editor behind the editor feature. Run cargo install gpui-empty-states --features editor and start gpui-empty-states-editor, or use the WebAssembly build of the same editor on this page. It writes the Rust, a complete main.rs and the install commands for the state on screen.",
  },
  {
    question: "Is the illustration picker on this page GPUI?",
    answer:
      "No. The picker is the React component the crate is generated from, so it loads instantly and matches the Rust code under it. The live demo below it is the real GPUI build.",
  },
  {
    question: "What does the looping animation cost?",
    answer:
      "A looping illustration is drawn as a stack of single-color layers and redraws the window every frame while it is visible. Without looping it is one static image.",
  },
] as const;

export const gpuiIllustrations = [
  ["Records", "stacked sheets for an empty table or collection"],
  ["Projects", "isometric cubes for an empty workspace"],
  ["Search", "a lens scanning a page for no results"],
  ["Chart", "bars on a base for analytics without data"],
  ["Upload", "a tray for a file drop zone"],
  ["Activity", "a timeline for an empty activity log"],
  ["Inbox", "an empty tray with a bell for notifications"],
  ["Comments", "speech bubbles for a thread without replies"],
  ["Offline", "a broken signal for a lost connection"],
  ["Trash", "an empty bin for deleted items"],
  ["Calendar", "a month grid for nothing scheduled"],
  ["Keyhole", "a lock for API keys"],
  ["KeyRing", "a key on a ring for tokens"],
  ["KeyMatrix", "a grid of keys for secrets"],
] as const;

export const gpuiHighlights = [
  "One element for the whole empty screen: illustration, title, description, actions, a help link and quick guides.",
  "14 isometric illustrations compiled into the crate, with no image files and no AssetSource.",
  "Colors mixed from four theme colors at render time, so it fits a light, a dark or a custom GPUI theme.",
  "Two entrances and three loops with a speed you set, switched off when the system asks for reduced motion.",
  "A compact size for panels and lists and a full-page size for a first-run screen.",
] as const;

export const gpuiSteps = [
  "Add gpui-empty-states to Cargo.toml next to gpui-pre 0.3.10, or next to gpui-component or gpui-kit 0.8.",
  "Build an EmptyState with a title, a description and one of the 14 Illustration variants.",
  "Add actions with on_click handlers, then return it from render or pass it to .child() where the list would be.",
] as const;

export const gpuiEcosystem = [
  {
    name: "GPUI",
    href: "https://www.gpui.rs",
    description:
      "The GPU-accelerated UI framework for Rust from the Zed team. The crate is a plain GPUI element.",
  },
  {
    name: "gpui-component",
    href: "https://github.com/longbridge/gpui-component",
    description:
      "A component library for GPUI with buttons, inputs, tables and more. Its buttons can go in the action row of an empty state.",
  },
  {
    name: "awesome-gpui",
    href: "https://github.com/zed-industries/awesome-gpui",
    description: "The list of GPUI apps, libraries and tools kept by Zed Industries.",
  },
  {
    name: "Zed",
    href: "https://zed.dev",
    description: "The code editor GPUI was built for.",
  },
] as const;

export const gpuiLinks = [
  {
    label: "crates.io",
    href: "https://crates.io/crates/gpui-empty-states",
  },
  {
    label: "GitHub",
    href: "https://github.com/remcostoeten/gpui-empty-states",
  },
  {
    label: "docs.rs",
    href: "https://docs.rs/gpui-empty-states",
  },
] as const;
