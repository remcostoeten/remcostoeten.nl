"use client";

import { lazy, use } from "react";
import type { ComponentType } from "react";
import { browser } from "react-dom";
import type { TToolSlug } from "./constants/tools";
import { ToolToaster } from "./ui/toast";

const TOOLS: Record<TToolSlug, ComponentType> = {
  "find-replace": lazy(() => import("./find-replace")),
  "diff-checker": lazy(() => import("./diff-checker")),
  "json-tool": lazy(() => import("./json-tool")),
  "svg-converter": lazy(() => import("./svg-converter")),
  "link-extractor": lazy(() => import("./link-extractor")),
  "coordinate-marker": lazy(() => import("./coordinate-marker")),
  "my-location": lazy(() => import("./my-location")),
  hemelsbreed: lazy(() => import("./hemelsbreed")),
  "heic-converter": lazy(() => import("./heic-converter")),
  "sendable-video": lazy(() => import("./sendable-video")),
  "gif-to-video": lazy(() => import("./gif-to-video")),
  "video-to-gif": lazy(() => import("./video-to-gif")),
};

type Props = {
  slug: TToolSlug;
};

export function ToolIsland({ slug }: Props) {
  use(browser("Tools read browser storage and device APIs, so they render only in the browser."));
  const Tool = TOOLS[slug];
  return (
    <>
      <Tool />
      <ToolToaster />
    </>
  );
}
