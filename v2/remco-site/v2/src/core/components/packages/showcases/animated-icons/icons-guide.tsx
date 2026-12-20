import Link from 'next/link'

import { AnimatedBellIcon } from '@/core/components/packages/animated-icons/icons/bell'

import {
    Branch,
    codeClass,
    Extension,
    Folder,
    Section,
    Snippet,
    Step,
    Strong
} from '../wall/guide-parts'
import { wallLinkClass } from '../wall/wall-header'
import { iconEntries } from './entries'
import { StateIcons } from './state-icons'

const stateCount = iconEntries.filter((entry) => entry.state).length

const colors = ['text-foreground', 'text-muted-foreground', 'text-[hsl(var(--sh-function))]']

const hoverExample = `useEffect(() => installIconHover(), []);

<button data-icon-trigger>
  <AnimatedBellIcon />
</button>`

const playExample = `const ref = useRef<SVGSVGElement>(null);

<AnimatedBellIcon ref={ref} />

if (ref.current) playIcon(ref.current);`

export function IconsGuide() {
    return (
        <Section id='install' title='Add the icons to your React app'>
            <Step
                text={
                    <>
                        One command copies every icon into your project as source code. To add a
                        single icon, open it above and copy its own install command. Pairs with the{' '}
                        <Link className={wallLinkClass} href='/components/empty-states'>
                            React empty states
                        </Link>{' '}
                        from the same registry.
                    </>
                }
                title='Install with shadcn'
            >
                <pre className={codeClass}>
                    <Folder name='components' />
                    <Branch>{'\n└─ '}</Branch>
                    <Folder name='animated-icons' />
                    <Branch>{'\n   ├─ '}</Branch>
                    <Strong>icon-frame</Strong>
                    <Extension>.tsx</Extension>
                    <Branch>{'\n   ├─ '}</Branch>
                    <Strong>animated-icons</Strong>
                    <Extension>.css</Extension>
                    <Branch>{'\n   └─ '}</Branch>
                    <Folder name='icons' />
                    <Branch>{'\n      ├─ '}</Branch>
                    <Strong>search</Strong>
                    <Extension>.tsx</Extension>
                    <Branch>{'\n      ├─ '}</Branch>
                    <Strong>search</Strong>
                    <Extension>.css</Extension>
                    <Branch>{'\n      └─ '}</Branch>
                    {iconEntries.length - 1} more icons
                </pre>
            </Step>
            <Step
                text={
                    <>
                        Call <code>installIconHover</code> from <code>icon-frame</code> once, for
                        example in your layout. Every icon then moves when you hover it. Add{' '}
                        <code>data-icon-trigger</code> to a button or link so its icon also moves
                        when you hover or focus the button.
                    </>
                }
                title='Animate on hover'
            >
                <Snippet code={hoverExample} label='Copy the hover example' />
            </Step>
            <Step
                text={
                    <>
                        To move an icon when something happens in your app, such as a finished save,
                        give it a ref and pass the element to <code>playIcon</code>, also from{' '}
                        <code>icon-frame</code>.
                    </>
                }
                title='Animate after an action'
            >
                <Snippet code={playExample} label='Copy the playIcon example' />
            </Step>
            <Step
                text={`${stateCount} icons have a prop for a second state and move from one to the other. Click one to try it.`}
                title='Icons with a state'
            >
                <StateIcons />
            </Step>
            <Step
                text={
                    <>
                        The lines use <code>currentColor</code>, so an icon takes the color of the
                        text around it. <code>size</code> is in pixels.
                    </>
                }
                title='It uses your text color'
            >
                <div aria-hidden='true' className='grid grid-cols-3 gap-2'>
                    {colors.map((color, index) => (
                        <div
                            className={`flex h-21 items-center justify-center rounded-[5px] border border-(--color-border-subtle) ${color}`}
                            key={color}
                        >
                            <AnimatedBellIcon size={20 + index * 8} />
                        </div>
                    ))}
                </div>
            </Step>
        </Section>
    )
}
