import Image from "next/image";
import { Geist } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { StaticCode } from "@/core/components/packages/code/static-code";
import { requirePackage } from "@/core/components/packages/data";
import { LazyDemo } from "@/core/components/packages/lazy-demo";
import "@/core/components/packages/packages.css";
import { packageJsonLd } from "@/core/components/packages/package-seo";
import {
  gpuiApi,
  gpuiEcosystem,
  gpuiFaq,
  gpuiHighlights,
  gpuiIllustrations,
  gpuiLinks,
  gpuiPage,
  gpuiSteps,
} from "@/core/components/packages/showcases/gpui/content";
import { WasmDemo } from "@/core/components/packages/showcases/gpui/wasm-demo";
import {
  cargoToml,
  editorInstall,
  fullExample,
  installRoute,
  plainExample,
  themeExample,
  wasmCargo,
  wasmEntry,
} from "@/core/components/packages/showcases/gpui/states";
import { PageHeader } from "@/core/components/ui/page-header";
import { RevealSection } from "@/core/components/ui/reveal-section";
import { SectionBand } from "@/core/components/ui/section-band";
import { pageSEO } from "@/core/lib/seo";

type Props = {
  id: string;
  title: string;
  meta?: string;
  children: ReactNode;
};

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });

const pkg = requirePackage("gpui-empty-states");

export const metadata = pageSEO({
  title: gpuiPage.title,
  description: gpuiPage.description,
  path: gpuiPage.path,
  image: gpuiPage.image,
});

export const instant = true;

const faqJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: gpuiFaq.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
}).replace(/</g, "\\u003c");

function Section({ id, title, meta, children }: Props) {
  return (
    <>
      <SectionBand />
      <RevealSection className="ps-sec pk" id={id}>
        <header className="ps-head">
          <h2>{title}</h2>
          {meta ? <span className="ps-meta">{meta}</span> : null}
        </header>
        <div className="ps-body space-y-4">{children}</div>
      </RevealSection>
    </>
  );
}

export default function GpuiEmptyStatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: packageJsonLd(pkg, null, {
            license: "https://opensource.org/licenses/MIT",
            image: gpuiPage.image,
            dateModified: gpuiPage.updatedAt,
            sameAs: gpuiLinks.map((link) => link.href),
            runtimePlatform: "GPUI",
          }),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <PageHeader
        lead={
          <>
            An empty state component for <a href="https://www.gpui.rs">GPUI</a>, the Rust UI
            framework behind the Zed editor. One <code>EmptyState</code> element takes a title, a
            description, an illustration, action buttons, a help link and quick guides. It ships 14
            isometric illustrations that are recolored from your theme and can loop, so a GPUI app
            has something to show for an empty list, a search without results or a lost connection.
          </>
        }
        meta="Rust crate · gpui-empty-states"
        title="Empty states for GPUI"
        trail={[
          { href: "/packages", label: "Packages" },
          { href: "/packages/gpui-empty-states", label: "GPUI empty states" },
        ]}
      />
      <div className="flex flex-wrap gap-2 px-6 pb-6 text-xs">
        {gpuiLinks.map((link) => (
          <a
            className="btn gap-1.5 rounded-sm px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:text-foreground active:scale-[0.97]"
            href={link.href}
            key={link.href}
            rel="noopener"
            target="_blank"
          >
            {link.label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>

      <Section id="loop" title="All 14 illustrations" meta="native GPUI window">
        <figure>
          <video
            aria-label="The 14 GPUI empty state illustrations looping in a native GPUI window: records, projects, search, chart, upload, activity, inbox, comments, offline, trash, calendar and three key variants"
            autoPlay
            className="w-full rounded-[3px] border border-(--color-border-subtle)"
            height={706}
            loop
            muted
            playsInline
            poster="/gpui-empty-states/gpui-empty-states-illustrations.webp"
            preload="metadata"
            width={1100}
          >
            <source src="/gpui-empty-states/gpui-empty-states-loop.webm" type="video/webm" />
            <source src="/gpui-empty-states/gpui-empty-states-loop.mp4" type="video/mp4" />
          </video>
          <figcaption className="mt-3 text-xs text-muted-foreground">
            All 14 illustrations with the Float loop, recorded from a native GPUI window on Linux.
          </figcaption>
        </figure>
      </Section>

      <Section id="preview" title="Pick a GPUI empty state and copy the Rust">
        <p className="ps-lead">
          Choose an illustration, then set the size, the entrance, the loop and its speed, the scale
          and the text. The preview shows the empty state, and the code under it is the Rust that
          renders the same thing in a GPUI window.
        </p>
        <LazyDemo className={`${geist.variable} min-h-[720px]`} name="gpui">
          <p className="font-mono text-[11px] text-muted-foreground">Loading the picker…</p>
        </LazyDemo>
      </Section>

      <Section id="browser" title="GPUI in the browser with WebAssembly" meta="wasm32">
        <p className="ps-lead">
          GPUI has a web platform. The Rust that draws a native window also compiles to WebAssembly
          and renders on a canvas with WebGPU, or WebGL2 where WebGPU is missing. This is the editor
          of the crate built that way. Pick a drawing from the contact sheet, set every option in
          the inspector and copy the Rust it writes. The panel under the preview has three tabs:
          Install with the cargo commands from an empty folder to a running window, main.rs with the
          whole program, and Snippet with the builder call.
        </p>
        <WasmDemo />
        <p className="ps-lead">
          The editor is part of the crate, behind the <code>editor</code> feature. Install it with
          cargo and the same window opens on your machine.
        </p>
        <StaticCode contents={editorInstall} lang="shellscript" name="Terminal" />
        <p className="ps-lead">
          To build your own GPUI app for the browser, make the crate a <code>cdylib</code>, depend
          on <code>gpui-pre-platform</code> without its default features on wasm, and start the app
          from a <code>wasm_bindgen</code> entry point. Build for{" "}
          <code>wasm32-unknown-unknown</code> and run <code>wasm-bindgen</code> on the result.
        </p>
        <StaticCode contents={wasmCargo} lang="toml" name="Cargo.toml" />
        <StaticCode contents={wasmEntry} lang="rust" name="src/lib.rs" />
        <p className="ps-lead">
          A browser build has no system fonts. Load yours with{" "}
          <code>cx.text_system().add_fonts(..)</code> before the first window opens, or text fails
          to resolve a font.
        </p>
      </Section>

      <Section id="features" title="What the GPUI crate gives you">
        <ul className="ps-prose list-disc pl-5">
          {gpuiHighlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <Image
          alt="The gpui-empty-states editor in a native GPUI window: a contact sheet of the illustrations, a full-page empty state with its Rust code, and the inspector with layout, entrance, loop, speed, parts and palette"
          className="h-auto w-full rounded-[3px] border border-(--color-border-subtle)"
          height={1075}
          sizes="(max-width: 672px) 100vw, 624px"
          src="/gpui-empty-states/gpui-empty-state-window.webp"
          width={1575}
        />
      </Section>

      <Section id="install" title="Install the crate" meta="cargo add">
        <p className="ps-lead">
          Add <code>gpui-empty-states</code> next to GPUI in <code>Cargo.toml</code>. The crate
          depends on <code>gpui-pre</code> 0.3.10, the GPUI release that <code>gpui-kit</code> and{" "}
          <code>gpui-component</code> 0.8 use.
        </p>
        <StaticCode contents={cargoToml} lang="toml" name="Cargo.toml" />
        <p className="ps-lead">
          Starting from an empty folder, these commands create a project with the crate, GPUI and
          its platform crate. The main.rs tab of the editor above holds a complete program for the
          state you picked, so <code>cargo run</code> opens a window.
        </p>
        <StaticCode contents={installRoute} lang="shellscript" name="Terminal" />
      </Section>

      <Section id="usage" title="How to add an empty state to a GPUI app">
        <ol className="ps-prose list-decimal pl-5">
          {gpuiSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="ps-lead">
          <code>EmptyState</code> implements <code>RenderOnce</code>, so you return it from{" "}
          <code>render</code> or pass it to <code>.child()</code> like a <code>div</code>. This view
          centers a full-page empty state with two actions, a link and two quick guides.
        </p>
        <StaticCode contents={fullExample} lang="rust" name="src/projects.rs" />
      </Section>

      <Section id="illustrations" title="14 illustrations for common empty screens">
        <p className="ps-lead">
          Each one is a variant of the <code>Illustration</code> enum. They are SVG templates
          compiled into the crate, so there are no image files to ship and no{" "}
          <code>AssetSource</code> to register.
        </p>
        <dl className="pk-list">
          {gpuiIllustrations.map(([name, use]) => (
            <div key={name}>
              <dt>Illustration::{name}</dt>
              <dd>{use}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="theming" title="Match your GPUI theme">
        <p className="ps-lead">
          Without colors the empty state follows the window appearance with a light and a dark
          palette. Pass your own four colors and the text, the buttons and every face of the
          illustration are mixed from them. Set a surface when the empty state sits on a card
          instead of the page.
        </p>
        <StaticCode contents={themeExample} lang="rust" name="src/themed.rs" />
      </Section>

      <Section id="animation" title="Animation in GPUI">
        <p className="ps-lead">
          <code>.animated(true)</code> plays an entrance once: illustration, text and actions fade
          and lift in 40ms apart. <code>.entrance(EmptyStateEntrance::Fade)</code> fades them in
          where they stand. <code>.looping(..)</code> keeps the illustration moving after that, and{" "}
          <code>.loop_speed(..)</code> sets how fast. Sheets float, chart bars grow from their base
          and a key swings on its ring. Records and Projects move differently for <code>Float</code>
          , <code>Spread</code> and <code>Pulse</code>.
        </p>
        <p className="ps-lead">
          GPUI snaps images to device pixels, so a looping illustration is drawn as a stack of
          single-color SVG layers that move with sub-pixel transforms. The window redraws every
          frame while one is visible. When the system asks for reduced motion the illustration stays
          one static image.
        </p>
      </Section>

      <Section id="plain-gpui" title="An empty state in plain GPUI">
        <p className="ps-lead">
          GPUI has no built-in empty state. Without a crate you center two lines of text with flex
          helpers on a <code>div</code>, and that is a fine start. The illustration, the button
          states, the entrance and the loop are the parts that take the time, and those are what{" "}
          <code>gpui-empty-states</code> adds.
        </p>
        <StaticCode contents={plainExample} lang="rust" name="src/plain.rs" />
      </Section>

      <Section id="api" title="The builder API">
        <dl className="pk-list">
          {gpuiApi.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>{item.description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="ecosystem" title="Where it fits among GPUI components">
        <p className="ps-lead">
          The crate depends on <code>gpui-pre</code> 0.3.10, the same GPUI release as{" "}
          <code>gpui-component</code> 0.8 and <code>gpui-kit</code> 0.8, so it drops into an app
          built on either. It runs wherever that GPUI release runs: Linux on Wayland and X11, macOS
          and Windows.
        </p>
        <dl className="pk-list">
          {gpuiEcosystem.map((item) => (
            <div key={item.name}>
              <dt>
                <a
                  className="underline decoration-foreground/25 underline-offset-3 transition-colors hover:decoration-foreground"
                  href={item.href}
                  rel="noopener"
                  target="_blank"
                >
                  {item.name}
                </a>
              </dt>
              <dd>{item.description}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="source" title="Generated from the React component">
        <p className="ps-lead">
          The illustrations are drawn once, in React. A build script renders them in headless
          Chrome, replaces each color with a mix level between foreground and surface, and reads the
          keyframes, durations and delays of every animated element. The output is Rust: SVG
          templates and animation tracks that GPUI plays back. The web version is the{" "}
          <Link href="/packages/empty-states">React empty state component</Link>, installed with
          shadcn.
        </p>
      </Section>

      <Section id="faq" title="Questions about GPUI empty states">
        <dl className="space-y-5">
          {gpuiFaq.map((item) => (
            <div key={item.question}>
              <dt className="text-sm font-medium">{item.question}</dt>
              <dd className="mt-1.5 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
