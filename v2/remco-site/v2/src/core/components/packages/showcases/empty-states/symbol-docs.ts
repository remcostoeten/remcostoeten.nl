import { gpuiIllustrations } from '@/core/components/packages/showcases/gpui/content'

import type { SymbolDoc } from '../wall/hover-card'
import { wallEntries } from './entries'
import type { Framework } from './framework'

const clickHandler =
    'fn on_click(\n    handler: impl Fn(&ClickEvent, &mut Window, &mut App)\n) -> Self'

const rustDocs: readonly [string, SymbolDoc][] = [
    [
        'EmptyState',
        {
            signature: 'pub struct EmptyState',
            text: 'An illustration, title, description, actions, link and guides, in that order. Only the title is required.'
        }
    ],
    [
        'EmptyState::new',
        {
            signature:
                'fn new(\n    id: impl Into<ElementId>,\n    title: impl Into<SharedString>\n) -> Self',
            text: 'An empty state with a title. The id scopes the ids of its buttons and its entrance animation.'
        }
    ],
    [
        'description',
        {
            signature: 'fn description(description: impl Into<SharedString>) -> Self',
            text: 'The muted text under the title.'
        }
    ],
    [
        'illustration',
        {
            signature: 'fn illustration(illustration: Illustration) -> Self',
            text: 'The illustration above the title.'
        }
    ],
    [
        'Illustration',
        {
            signature: 'pub enum Illustration',
            text: `The ${gpuiIllustrations.length} illustrations that can be drawn above the title.`
        }
    ],
    [
        'size',
        {
            signature: 'fn size(size: EmptyStateSize) -> Self',
            text: 'Picks the compact or the full-page layout.'
        }
    ],
    [
        'EmptyStateSize',
        {
            signature: 'pub enum EmptyStateSize',
            text: 'Md is a compact panel with a 16px title. Lg is a full page with a 24px title.'
        }
    ],
    [
        'EmptyStateSize::Lg',
        { signature: 'EmptyStateSize::Lg', text: 'A full page with a 24px title.' }
    ],
    [
        'animated',
        {
            signature: 'fn animated(animated: bool) -> Self',
            text: 'Fades each part in while it rises 6px, 40ms apart, the first time it is shown.'
        }
    ],
    [
        'entrance',
        {
            signature: 'fn entrance(entrance: EmptyStateEntrance) -> Self',
            text: 'Brings each part in with the given entrance, 40ms apart, the first time it is shown.'
        }
    ],
    [
        'EmptyStateEntrance',
        {
            signature: 'pub enum EmptyStateEntrance {\n    Rise,\n    Fade,\n}',
            text: 'How the parts come in.'
        }
    ],
    [
        'EmptyStateEntrance::Fade',
        { signature: 'EmptyStateEntrance::Fade', text: 'Each part fades in where it stands.' }
    ],
    [
        'looping',
        {
            signature: 'fn looping(looping: IllustrationLoop) -> Self',
            text: 'Keeps the illustration moving in a loop.'
        }
    ],
    [
        'IllustrationLoop',
        {
            signature: 'pub enum IllustrationLoop {\n    Float,\n    Spread,\n    Pulse,\n}',
            text: 'Records, Projects, Organizations and FileSources move differently per variant. The others have one loop.'
        }
    ],
    [
        'IllustrationLoop::Float',
        {
            signature: 'IllustrationLoop::Float',
            text: 'The layers rise and settle one after another. This is the default.'
        }
    ],
    [
        'IllustrationLoop::Spread',
        { signature: 'IllustrationLoop::Spread', text: 'The layers slide apart and back.' }
    ],
    [
        'IllustrationLoop::Pulse',
        { signature: 'IllustrationLoop::Pulse', text: 'The layers fade one after another.' }
    ],
    [
        'loop_speed',
        {
            signature: 'fn loop_speed(speed: f32) -> Self',
            text: '2. plays the loop twice as fast, 0.5 half as fast. Zero and below are ignored.'
        }
    ],
    [
        'illustration_scale',
        {
            signature: 'fn illustration_scale(scale: f32) -> Self',
            text: '1.5 draws the illustration one and a half times as large. Zero and below are ignored.'
        }
    ],
    [
        'action',
        {
            signature: 'fn action(action: EmptyStateAction) -> Self',
            text: 'Adds a button to the action row.'
        }
    ],
    [
        'EmptyStateAction',
        { signature: 'pub struct EmptyStateAction', text: 'A button in the action row.' }
    ],
    [
        'EmptyStateAction::new',
        {
            signature:
                'fn new(\n    id: impl Into<ElementId>,\n    label: impl Into<SharedString>\n) -> Self',
            text: 'A primary button. The id has to be unique within the empty state.'
        }
    ],
    [
        'secondary',
        {
            signature: 'fn secondary() -> Self',
            text: 'Draws the button outlined instead of filled.'
        }
    ],
    [
        'Artwork',
        {
            signature: 'pub struct Artwork',
            text: 'An illustration on its own, without the text and the actions of an empty state.'
        }
    ],
    [
        'Artwork::new',
        {
            signature:
                'fn new(\n    id: impl Into<ElementId>,\n    illustration: Illustration\n) -> Self',
            text: 'An illustration at its own size. The id scopes its loop animation.'
        }
    ],
    [
        'colors',
        {
            signature: 'fn colors(colors: EmptyStateColors) -> Self',
            text: 'Overrides the palette. Without it, the light or dark palette follows the window appearance.'
        }
    ],
    [
        'EmptyStateColors',
        {
            signature:
                'pub struct EmptyStateColors {\n    background: Rgba,\n    foreground: Rgba,\n    muted: Rgba,\n    border: Rgba,\n    surface: Rgba,\n    accent: Option<Rgba>,\n}',
            text: 'The palette. The surface defaults to the background, and the accent colors the moving part of an illustration.'
        }
    ],
    [
        'EmptyStateColors::new',
        {
            signature:
                'fn new(\n    background: impl Into<Rgba>,\n    foreground: impl Into<Rgba>,\n    muted: impl Into<Rgba>,\n    border: impl Into<Rgba>\n) -> Self',
            text: 'A palette from four colors, with the surface set to the background.'
        }
    ],
    [
        'surface',
        {
            signature: 'fn surface(surface: impl Into<Rgba>) -> Self',
            text: 'Sets a surface color that differs from the background, such as a card.'
        }
    ],
    ['rgb', { signature: 'fn rgb(hex: u32) -> Rgba', text: 'A GPUI color from a hex number.' }],
    ['on_click', { signature: clickHandler, text: 'Runs on a click.' }],
    [
        'open_url',
        { signature: 'fn open_url(&self, url: &str)', text: 'GPUI opens the URL in the browser.' }
    ],
    [
        'link',
        {
            signature: 'fn link(link: EmptyStateLink) -> Self',
            text: 'The help link under the actions.'
        }
    ],
    [
        'EmptyStateLink',
        {
            signature: 'pub struct EmptyStateLink',
            text: 'A small help link with an info icon before it.'
        }
    ],
    [
        'EmptyStateLink::new',
        {
            signature: 'fn new(label: impl Into<SharedString>) -> Self',
            text: 'A link with the given label.'
        }
    ],
    [
        'guides_title',
        {
            signature: 'fn guides_title(title: impl Into<SharedString>) -> Self',
            text: 'The muted heading above the quick guides.'
        }
    ],
    [
        'guides',
        {
            signature:
                'fn guides(\n    guides: impl IntoIterator<Item = EmptyStateGuide>\n) -> Self',
            text: 'Adds cards to the quick guides grid.'
        }
    ],
    [
        'EmptyStateGuide',
        {
            signature: 'pub struct EmptyStateGuide',
            text: 'A card in the quick guides grid at the bottom.'
        }
    ],
    [
        'EmptyStateGuide::new',
        {
            signature:
                'fn new(\n    id: impl Into<ElementId>,\n    label: impl Into<SharedString>\n) -> Self',
            text: 'A guide card. The id has to be unique within the empty state.'
        }
    ],
    ...gpuiIllustrations.map(([name, text]): [string, SymbolDoc] => [
        `Illustration::${name}`,
        {
            signature: `Illustration::${name}`,
            text: `${text.charAt(0).toUpperCase()}${text.slice(1)}.`
        }
    ])
]

const reactDocs: readonly [string, SymbolDoc][] = [
    ...wallEntries
        .flatMap((entry) => entry.imports)
        .map((name): [string, SymbolDoc] => [
            name,
            {
                signature: `function ${name}(props: IllustrationProps)`,
                text: 'Takes the props of a div. The loop of the empty state moves it too.'
            }
        ]),
    [
        'KeyIllustration',
        {
            signature: 'function KeyIllustration(props: KeyIllustrationProps)',
            text: 'An illustration for keys and tokens, with a variant prop for the drawing.'
        }
    ],
    [
        'IconStack',
        {
            signature: 'function IconStack(props: IconStackProps)',
            text: 'Three stacked cards with your icon on the front one.'
        }
    ],
    ...['BuildingIcon', 'FolderIcon'].map((name): [string, SymbolDoc] => [
        name,
        {
            signature: `function ${name}(props: ComponentPropsWithoutRef<"svg">)`,
            text: 'An icon for the IconStack. Any other icon works too.'
        }
    ]),
    [
        'EmptyState',
        {
            signature: 'function EmptyState(props: EmptyStateProps)',
            text: 'An illustration, title, description, actions, link and guides, in that order. Only the title is required.'
        }
    ],
    ['title', { signature: 'title: ReactNode', text: 'The heading, and the only required prop.' }],
    [
        'description',
        { signature: 'description?: ReactNode', text: 'The muted text under the title.' }
    ],
    [
        'illustration',
        {
            signature: 'illustration?: ReactNode',
            text: 'The drawing above the title. Any React content works.'
        }
    ],
    ['icon', { signature: 'icon: ReactNode', text: 'The icon on the front card.' }],
    [
        'size',
        {
            signature: 'size?: "md" | "lg"',
            text: 'md is a compact panel. lg is a full page with a larger title.'
        }
    ],
    [
        'animated',
        {
            signature: 'animated?: boolean | "rise" | "fade" | "blur"',
            text: 'Plays one entrance when the empty state appears. true is the same as rise.'
        }
    ],
    [
        'loop',
        {
            signature: 'loop?: boolean | "float" | "spread" | "pulse"',
            text: 'Keeps the illustration moving. true is the same as float.'
        }
    ],
    [
        'pointer',
        {
            signature: 'pointer?: boolean | "tilt" | "parallax"',
            text: 'Lets the illustration follow the pointer. true is the same as tilt.'
        }
    ],
    [
        'actions',
        {
            signature: 'actions?: readonly EmptyStateAction[]',
            text: 'Buttons with an id, a label, an optional icon and the props of a button.'
        }
    ],
    [
        'guides',
        {
            signature: 'guides?: readonly EmptyStateGuide[]',
            text: 'Cards at the bottom that link to a guide.'
        }
    ],
    [
        'guidesTitle',
        { signature: 'guidesTitle?: ReactNode', text: 'The muted heading above the guides.' }
    ],
    ['link', { signature: 'link?: EmptyStateLink', text: 'The help link under the actions.' }]
]

export const symbolDocs: Record<Framework, ReadonlyMap<string, SymbolDoc>> = {
    gpui: new Map(rustDocs),
    react: new Map(reactDocs)
}
