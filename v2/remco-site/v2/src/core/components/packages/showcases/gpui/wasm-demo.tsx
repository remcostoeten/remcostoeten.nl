"use client";

import Image from "next/image";
import { useState } from "react";

const demoUrl = "/gpui-empty-states/demo/index.html";

export function WasmDemo() {
  const [running, setRunning] = useState(false);

  if (running) {
    return (
      <iframe
        src={demoUrl}
        title="The gpui-empty-states editor running as WebAssembly"
        allow="clipboard-write"
        className="block h-[860px] w-full rounded-[3px] border border-(--color-border-subtle) bg-[#0a0a0a]"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setRunning(true)}
      className="group relative block w-full overflow-hidden rounded-[3px] border border-(--color-border-subtle) text-left outline-none"
    >
      <Image
        src="/gpui-empty-states/gpui-empty-state-window.webp"
        width={1575}
        height={1075}
        sizes="(max-width: 672px) 100vw, 624px"
        alt="The gpui-empty-states editor: a contact sheet of the illustrations, a GPUI empty state with its Rust code, and an inspector with layout, entrance, loop, speed, parts and palette"
        className="h-auto w-full opacity-50 transition-opacity duration-200 ease-out group-hover:opacity-70 group-focus-visible:opacity-70"
      />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center">
        <span className="btn rounded-sm px-3 py-2 text-sm text-foreground transition-transform duration-150 ease-out group-hover:bg-(--color-button-bg-hover) group-focus-visible:bg-(--color-button-bg-hover) group-active:scale-[0.97]">
          Open the GPUI editor in your browser
        </span>
        <span className="font-mono text-[11px] text-foreground">
          2.9 MB of WebAssembly, drawn with WebGPU or WebGL2
        </span>
      </span>
    </button>
  );
}
