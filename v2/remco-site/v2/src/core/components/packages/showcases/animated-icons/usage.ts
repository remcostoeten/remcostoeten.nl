import type { SymbolDoc } from '../wall/hover-card'
import { iconEntries, type IconEntry } from './entries'

export const iconTriggers = ['hover', 'click', 'loop'] as const
export const iconSizes = ['16', '20', '24', '32', '48'] as const
export const iconStrokes = ['1', '1.5', '2'] as const

export type IconTrigger = (typeof iconTriggers)[number]

export type IconValues = {
    size: string
    stroke: string
    trigger: IconTrigger
    on: boolean
}

export const iconDefaults: IconValues = { size: '20', stroke: '1.5', trigger: 'hover', on: false }

export const loopInterval = 1800

const registryBase = 'https://www.remcostoeten.com/r'
const installDir = '@/components/animated-icons'

const reactImports: Record<IconTrigger, string> = {
    hover: 'useEffect',
    click: 'type MouseEvent',
    loop: 'useEffect, useRef'
}

export function parseTrigger(value: string): IconTrigger {
    return iconTriggers.find((option) => option === value) ?? 'hover'
}

function baseName(entry: IconEntry) {
    return entry.component.replace(/^Animated|Icon$/g, '')
}

function iconFile(entry: IconEntry) {
    return baseName(entry)
        .replace(/([a-z])([A-Z])/g, '$1-$2')
        .toLowerCase()
}

/**
 * @name iconInstall
 * @description Returns the shadcn command that adds one icon and the shared frame it needs.
 * @example
 * const command = iconInstall(entry);
 */
export function iconInstall(entry: IconEntry) {
    return `npx shadcn@latest add ${registryBase}/animated-icon-${iconFile(entry)}.json`
}

function iconProps(entry: IconEntry, values: IconValues) {
    const props: string[] = []
    if (values.size !== '16') props.push(`size={${values.size}}`)
    if (values.stroke !== '1.5') props.push(`strokeWidth={${values.stroke}}`)
    if (entry.state && values.on) props.push(entry.state.prop)
    return props.length > 0 ? ` ${props.join(' ')}` : ''
}

function importLines(entry: IconEntry, trigger: IconTrigger) {
    const helper = trigger === 'hover' ? 'installIconHover' : 'playIcon'
    return [
        `import { ${reactImports[trigger]} } from "react";`,
        `import { ${entry.component} } from "${installDir}/icons/${iconFile(entry)}";`,
        `import { ${helper} } from "${installDir}/icon-frame";`
    ]
}

function componentLines(entry: IconEntry, values: IconValues) {
    const name = baseName(entry)
    const tag = `<${entry.component}${iconProps(entry, values)} />`

    if (values.trigger === 'click')
        return `export function ${name}Button() {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    const icon = event.currentTarget.querySelector<SVGSVGElement>(".animated-icon");
    if (icon) playIcon(icon);
  }

  return (
    <button type="button" onClick={handleClick}>
      ${tag}
      ${entry.name}
    </button>
  );
}`

    if (values.trigger === 'loop')
        return `export function ${name}Loop() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (ref.current) playIcon(ref.current);
    }, ${loopInterval});
    return () => clearInterval(interval);
  }, []);

  return <${entry.component} ref={ref}${iconProps(entry, values)} />;
}`

    return `export function ${name}Button() {
  useEffect(() => installIconHover(), []);

  return (
    <button type="button" data-icon-trigger>
      ${tag}
      ${entry.name}
    </button>
  );
}`
}

/**
 * @name buildIconUsage
 * @description Builds the component that plays an icon on the chosen trigger, imports included. Props that match the defaults of the icon are left out.
 * @example
 * const code = buildIconUsage(entry, iconDefaults);
 */
export function buildIconUsage(entry: IconEntry, values: IconValues) {
    return [...importLines(entry, values.trigger), '', componentLines(entry, values)].join('\n')
}

export const iconDocs: ReadonlyMap<string, SymbolDoc> = new Map<string, SymbolDoc>([
    ...iconEntries.map(({ component, summary }): [string, SymbolDoc] => [
        component,
        { signature: `function ${component}(props: AnimatedIconProps)`, text: `${summary}.` }
    ]),
    [
        'installIconHover',
        {
            signature: 'function installIconHover(root?: Document): () => void',
            text: 'Plays icons on hover and keyboard focus of their trigger. Every call shares one set of listeners, and the returned function removes them.'
        }
    ],
    [
        'playIcon',
        {
            signature: 'function playIcon(icon: SVGSVGElement): void',
            text: 'Plays the icon once from the start.'
        }
    ],
    [
        'size',
        { signature: 'size?: number', text: 'Width and height in pixels. The default is 16.' }
    ],
    [
        'strokeWidth',
        {
            signature: 'strokeWidth?: number',
            text: 'Thickness of the lines on the 24 by 24 grid. The default is 1.5.'
        }
    ]
])
