export const gpuiLoops = ["Float", "Spread", "Pulse"] as const;

export type GpuiLoop = (typeof gpuiLoops)[number];

export type GpuiState = {
  illustration: string;
  id: string;
  title: string;
  description: string;
  action: string;
};

export const gpuiStates: readonly GpuiState[] = [
  {
    illustration: "Records",
    id: "records",
    title: "Your record space is empty",
    description: "Connect a source or upload a CSV to add records.",
    action: "Connect source",
  },
  {
    illustration: "Projects",
    id: "projects",
    title: "No projects to show",
    description: "Create a project or start from a template.",
    action: "New project",
  },
  {
    illustration: "Search",
    id: "search",
    title: "No results found",
    description: "Try a different search term or clear the filters.",
    action: "Clear filters",
  },
  {
    illustration: "Chart",
    id: "analytics",
    title: "No data yet",
    description: "Charts appear here once the first events arrive.",
    action: "View setup guide",
  },
  {
    illustration: "Upload",
    id: "uploads",
    title: "No files uploaded",
    description: "Drop files here or browse to upload.",
    action: "Browse files",
  },
  {
    illustration: "Activity",
    id: "activity",
    title: "No activity yet",
    description: "Events show up here as your team makes changes.",
    action: "Refresh",
  },
  {
    illustration: "Inbox",
    id: "inbox",
    title: "You're all caught up",
    description: "New notifications will land here.",
    action: "Notification settings",
  },
  {
    illustration: "Comments",
    id: "comments",
    title: "No comments yet",
    description: "Start the conversation with the first comment.",
    action: "Write a comment",
  },
  {
    illustration: "Offline",
    id: "offline",
    title: "You're offline",
    description: "Changes sync when you're back online.",
    action: "Try again",
  },
  {
    illustration: "Trash",
    id: "trash",
    title: "Trash is empty",
    description: "Deleted items stay here for 30 days.",
    action: "Back to files",
  },
  {
    illustration: "Calendar",
    id: "calendar",
    title: "Nothing scheduled",
    description: "Events you create or accept appear on your calendar.",
    action: "New event",
  },
  {
    illustration: "Keyhole",
    id: "api-keys",
    title: "No API keys yet",
    description: "Create a key to authenticate requests to the API.",
    action: "Create key",
  },
  {
    illustration: "KeyRing",
    id: "tokens",
    title: "No tokens issued",
    description: "Tokens you issue for integrations are listed here.",
    action: "Issue token",
  },
  {
    illustration: "KeyMatrix",
    id: "secrets",
    title: "No secrets stored",
    description: "Add a secret to share it with your deployments.",
    action: "Add secret",
  },
];

export const gpuiSizes = ["Md", "Lg"] as const;
export const gpuiEntrances = ["Rise", "Fade"] as const;
export const gpuiSpeeds = [0.5, 1, 2, 4] as const;
export const gpuiScales = [0.75, 1, 1.5, 2] as const;

export type GpuiSize = (typeof gpuiSizes)[number];
export type GpuiEntrance = (typeof gpuiEntrances)[number];

export type GpuiConfig = {
  state: GpuiState;
  title: string;
  description: string;
  action: string;
  size: GpuiSize;
  entrance: GpuiEntrance | null;
  loop: GpuiLoop | null;
  speed: number;
  scale: number;
  actions: boolean;
  link: boolean;
  guides: boolean;
};

const importWidth = 72;

export function configFor(state: GpuiState): GpuiConfig {
  return {
    state,
    title: state.title,
    description: state.description,
    action: state.action,
    size: "Md",
    entrance: "Rise",
    loop: "Float",
    speed: 1,
    scale: 1,
    actions: true,
    link: false,
    guides: false,
  };
}

export const defaultGpuiConfig = configFor(gpuiStates[1]);

export function codeName(config: GpuiConfig) {
  return `src/${config.state.id.replace(/-/g, "_")}_empty.rs`;
}

function rustNumber(value: number) {
  return Number.isInteger(value) ? `${value}.` : String(value);
}

function importLine(names: readonly string[]) {
  const one = `use gpui_empty_states::{${names.join(", ")}};`;
  if (one.length <= importWidth) return one;
  const rows = [""];
  for (const name of names) {
    const last = rows.length - 1;
    if (rows[last] && rows[last].length + name.length + 2 > importWidth - 4) rows.push("");
    const row = rows.length - 1;
    rows[row] += `${rows[row] ? " " : ""}${name},`;
  }
  return `use gpui_empty_states::{\n${rows.map((row) => `    ${row}`).join("\n")}\n};`;
}

/**
 * @name buildRust
 * @description Builds the Rust source for one GPUI empty state from the
 * values set in the editor, leaving out every builder call that matches the
 * default of the crate. It produces the same text as the editor that ships
 * in the crate.
 *
 * @example
 * const code = buildRust(configFor(gpuiStates[0]))
 */
export function buildRust(config: GpuiConfig) {
  const imports = ["EmptyState", "Illustration"];
  const lines = [
    `EmptyState::new(${JSON.stringify(config.state.id)}, ${JSON.stringify(config.title)})`,
  ];
  if (config.description.trim())
    lines.push(`    .description(${JSON.stringify(config.description)})`);
  lines.push(`    .illustration(Illustration::${config.state.illustration})`);
  if (config.size === "Lg") {
    imports.push("EmptyStateSize");
    lines.push("    .size(EmptyStateSize::Lg)");
  }
  if (config.entrance === "Rise") lines.push("    .animated(true)");
  if (config.entrance === "Fade") {
    imports.push("EmptyStateEntrance");
    lines.push("    .entrance(EmptyStateEntrance::Fade)");
  }
  if (config.loop) {
    imports.push("IllustrationLoop");
    lines.push(`    .looping(IllustrationLoop::${config.loop})`);
    if (config.speed !== 1) lines.push(`    .loop_speed(${rustNumber(config.speed)})`);
  }
  if (config.scale !== 1) lines.push(`    .illustration_scale(${rustNumber(config.scale)})`);
  if (config.actions) {
    imports.push("EmptyStateAction");
    lines.push(
      `    .action(EmptyStateAction::new("primary", ${JSON.stringify(config.action)}))`,
      '    .action(EmptyStateAction::new("secondary", "Import").secondary())',
    );
  }
  if (config.link) {
    imports.push("EmptyStateLink");
    lines.push('    .link(EmptyStateLink::new("Learn more"))');
  }
  if (config.guides) {
    imports.push("EmptyStateGuide");
    lines.push(
      '    .guides_title("Quick starts")',
      "    .guides([",
      '        EmptyStateGuide::new("import", "Import a repository"),',
      '        EmptyStateGuide::new("cli", "Deploy from the CLI"),',
      "    ])",
    );
  }
  return `${importLine(imports.toSorted())}\n\n${lines.join("\n")}`;
}

export const cargoToml = `[dependencies]
gpui-empty-states = "0.1.1"
gpui = { package = "gpui-pre", version = "=0.3.10" }`;

export const installRoute = `cargo new empty-demo
cd empty-demo
cargo add gpui-empty-states
cargo add gpui-pre@=0.3.10 --rename gpui --no-default-features
cargo add gpui-pre-platform@=0.3.10 --rename gpui_platform \\
    --features font-kit,x11,wayland,runtime_shaders`;

export const editorInstall = `cargo install gpui-empty-states --features editor
gpui-empty-states-editor`;

export const fullExample = `use gpui::{Context, IntoElement, ParentElement, Render, Styled, Window, div};
use gpui_empty_states::{
    EmptyState, EmptyStateAction, EmptyStateGuide, EmptyStateLink, EmptyStateSize, Illustration,
    IllustrationLoop,
};

struct Projects;

impl Render for Projects {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().size_full().flex().items_center().justify_center().child(
            EmptyState::new("projects", "No projects to show")
                .description("Create a project or start from a template.")
                .illustration(Illustration::Projects)
                .size(EmptyStateSize::Lg)
                .animated(true)
                .looping(IllustrationLoop::Float)
                .action(EmptyStateAction::new("new", "New project"))
                .action(EmptyStateAction::new("templates", "Explore templates").secondary())
                .link(
                    EmptyStateLink::new("Learn more about projects")
                        .on_click(|_, _, cx| cx.open_url("https://www.gpui.rs")),
                )
                .guides_title("Quick starts")
                .guides([
                    EmptyStateGuide::new("import", "Import a repository"),
                    EmptyStateGuide::new("cli", "Deploy from the CLI"),
                ]),
        )
    }
}`;

export const themeExample = `use gpui::rgb;
use gpui_empty_states::{EmptyState, EmptyStateColors, Illustration};

fn themed() -> EmptyState {
    let colors = EmptyStateColors::new(
        rgb(0x0a0a0a),
        rgb(0xededed),
        rgb(0x8a8a8a),
        rgb(0x262626),
    )
    .surface(rgb(0x141414));

    EmptyState::new("inbox", "You're all caught up")
        .illustration(Illustration::Inbox)
        .colors(colors)
}`;

export const plainExample = `use gpui::{IntoElement, ParentElement, Styled, div, px, rgb};

fn projects_empty() -> impl IntoElement {
    div()
        .size_full()
        .flex()
        .flex_col()
        .items_center()
        .justify_center()
        .gap(px(8.))
        .child(div().text_size(px(16.)).child("No projects to show"))
        .child(
            div()
                .text_size(px(14.))
                .text_color(rgb(0x8a8a8a))
                .child("Create a project or start from a template."),
        )
}`;

export const animationExample = `use std::time::Duration;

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
}`;

export const wasmCargo = `[lib]
crate-type = ["cdylib", "rlib"]

[target.'cfg(target_family = "wasm")'.dependencies]
gpui_platform = { package = "gpui-pre-platform", version = "=0.3.10", default-features = false }
wasm-bindgen = "0.2"`;

export const wasmEntry = `use gpui::App;

#[cfg(target_family = "wasm")]
#[wasm_bindgen::prelude::wasm_bindgen(start)]
pub fn start() {
    gpui_platform::web_init();
    gpui_platform::single_threaded_web().run(|cx: &mut App| open(cx));
}`;
