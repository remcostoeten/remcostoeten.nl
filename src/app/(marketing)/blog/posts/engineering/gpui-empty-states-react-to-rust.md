---
title: 'GPUI empty states: porting animated React SVGs to Rust'
publishedAt: '2026-11-21'
summary: 'How I ported 14 animated SVG illustrations from React to a GPUI crate in Rust: recoloring at runtime, sub-pixel animation with single-color layers, keyframes read from Chrome, and the same app running in the browser as WebAssembly.'
tags: ['gpui', 'rust', 'animation', 'svg', 'webassembly']
topic: 'Engineering'
author: 'Remco Stoeten'
canonicalUrl: 'https://remcostoeten.nl/blog/engineering/gpui-empty-states-react-to-rust'
slug: 'gpui-empty-states-react-to-rust'
draft: true
---

I have a set of [React empty states](/packages/empty-states) with isometric illustrations that loop. Then I started building a desktop app with [GPUI](https://www.gpui.rs), the Rust UI framework behind Zed, and wanted the same empty states there. GPUI has no empty state element and very few ready-made components, so I ported mine. The result is [gpui-empty-states](/packages/gpui-empty-states), on [crates.io](https://crates.io/crates/gpui-empty-states) and [GitHub](https://github.com/remcostoeten/gpui-empty-states).

This post covers the three things that were not obvious.

## Recoloring an SVG at runtime in GPUI

The React illustrations take their colors from CSS variables. GPUI has no CSS, and shipping one SVG per theme does not scale past two themes.

Every color in the illustrations is a mix between two tokens: the foreground and the surface. So the build step replaces each color with its mix level, a number from 0 to 255. At render time the crate fills the levels in from the palette of the app and hands GPUI a finished SVG. No asset files, no `AssetSource`.

## Why an animated image jitters in GPUI

My first attempt moved the whole illustration with an `img()` element. It jittered. GPUI snaps images to device pixels, and a sheet that floats three pixels over three seconds spends most of that time between two pixels.

`svg()` elements do not have that problem. They take a `Transformation` and render at sub-pixel positions:

```rust title="src/float.rs"
use std::time::Duration;

use gpui::{
    Animation, AnimationExt, IntoElement, Styled, Transformation, point, px, svg,
};

fn floating_sheet() -> impl IntoElement {
    svg()
        .path("illustrations/sheet.svg")
        .size(px(120.))
        .with_animation(
            "sheet-float",
            Animation::new(Duration::from_millis(3600)).repeat(),
            |sheet, delta| {
                let lift = (delta * std::f32::consts::TAU).sin() * -3.;
                sheet.with_transformation(Transformation::translate(point(px(0.), px(lift))))
            },
        )
}
```

The catch is that a GPUI `svg()` is an alpha mask in one color. So a looping illustration is split into single-color layers that are stacked and animated one by one. The busiest illustration has 94 of them. Without a loop it stays one static image.

## Reading the keyframes from Chrome instead of porting them by hand

The React version has dozens of CSS animations with their own durations, delays and easings. Retyping those in Rust would drift the first time I touch the React source.

The generator renders every illustration in headless Chrome and asks the browser what it is animating: `element.getAnimations()`, then `effect.getKeyframes()` and `effect.getComputedTiming()`. That gives the resolved keyframes, including the ones Chrome fills in itself. The script writes them out as Rust: tracks of translate, scale, rotate and opacity keys with linear, cubic-bezier or steps easing. Change the React illustration, run the build, and the Rust follows.

Two things did not make it across. GPUI cannot animate a stroke, so marching dashes and lines that draw themselves fade in instead.

## GPUI in the browser

GPUI has a web platform. The editor that ships in the crate compiles to `wasm32-unknown-unknown` and draws on a canvas with WebGPU, or WebGL2 as a fallback. You can run it on the [package page](/packages/gpui-empty-states#browser). The one surprise: a browser build has no system fonts, so the app has to load its own before the first window opens.
