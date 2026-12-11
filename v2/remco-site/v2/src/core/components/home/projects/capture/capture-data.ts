export type CaptureModeName = "Region" | "Window" | "Screen";

export type CaptureStep = readonly [label: string, ms: number];

export type CaptureMode = {
  name: CaptureModeName;
  key: string;
  keys?: readonly string[];
  command?: string;
  total: number;
  label: string;
  result: string;
  steps: readonly CaptureStep[];
};

export const slowdown = 7;

export const captureModes: readonly CaptureMode[] = [
  {
    name: "Region",
    key: "Print",
    keys: ["Print"],
    total: 88,
    label: "until you can drag",
    result: "1240 × 760",
    steps: [
      ["Shortcut to daemon", 2],
      ["Grab the 4K frame", 46],
      ["Paint frozen overlay", 40],
    ],
  },
  {
    name: "Window",
    key: "capture window",
    command: "$ kiekje capture window",
    total: 88,
    label: "until the window lights up",
    result: "Konsole",
    steps: [
      ["Shortcut to daemon", 2],
      ["Grab the 4K frame", 46],
      ["Overlay, snap to window", 40],
    ],
  },
  {
    name: "Screen",
    key: "Shift Print",
    keys: ["Shift", "Print"],
    total: 136,
    label: "to the clipboard",
    result: "5760 × 2160",
    steps: [
      ["Shortcut to daemon", 2],
      ["Grab every monitor", 53],
      ["Stitch on a worker", 18],
      ["Encode PNG", 59],
      ["Offer to clipboard", 4],
    ],
  },
];
