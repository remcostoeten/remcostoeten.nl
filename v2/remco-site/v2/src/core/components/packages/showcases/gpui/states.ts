export const cargoToml = `[dependencies]
gpui-empty-states = "0.2.0"
gpui = { package = "gpui-pre", version = "=0.3.10" }`;

export const installRoute = `cargo new empty-demo
cd empty-demo
cargo add gpui-empty-states
cargo add gpui-pre@=0.3.10 --rename gpui --no-default-features
cargo add gpui-pre-platform@=0.3.10 --rename gpui_platform \\
    --features font-kit,x11,wayland,runtime_shaders`;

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
