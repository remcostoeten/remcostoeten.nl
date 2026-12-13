import Link from "next/link";
import { AnimatedBellIcon } from "@/core/components/packages/animated-icons/icons/bell";
import { wallLinkClass } from "../wall/wall-header";
import { CopyButton } from "../wall/copy-button";
import { Branch, codeClass, Extension, Folder, Section, Step, Strong } from "../wall/guide-parts";
import { iconEntries } from "./entries";
import { StateIcons } from "./state-icons";

const stateCount = iconEntries.filter((entry) => entry.state).length;

const colors = ["text-foreground", "text-muted-foreground", "text-[hsl(var(--sh-function))]"];

const hoverExample = `useEffect(() => installIconHover(), []);

<button data-icon-trigger>
  <AnimatedBellIcon />
</button>`;

const playExample = `const icon = ref.current;
if (icon) playIcon(icon);`;

export function IconsGuide() {
  return (
    <Section id="install" title="Add the icons to your React app">
      <Step
        text={
          <>
            One command copies every icon into your project as source code. To add a single icon,
            open it above and copy its own install command. Pairs with the{" "}
            <Link className={wallLinkClass} href="/components/empty-states">
              React empty states
            </Link>{" "}
            from the same registry.
          </>
        }
        title="Install with shadcn"
      >
        <pre className={`pk-ink ${codeClass}`}>
          <Folder name="components" />
          <Branch>{"\n└─ "}</Branch>
          <Folder name="animated-icons" />
          <Branch>{"\n   ├─ "}</Branch>
          <Strong>icon-frame</Strong>
          <Extension>.tsx</Extension>
          <Branch>{"\n   ├─ "}</Branch>
          <Strong>animated-icons</Strong>
          <Extension>.css</Extension>
          <Branch>{"\n   └─ "}</Branch>
          <Folder name="icons" />
          <Branch>{"\n      ├─ "}</Branch>
          <Strong>search</Strong>
          <Extension>.tsx</Extension>
          <Branch>{"\n      ├─ "}</Branch>
          <Strong>search</Strong>
          <Extension>.css</Extension>
          <Branch>{"\n      └─ "}</Branch>
          {iconEntries.length - 1} more icons
        </pre>
      </Step>
      <Step
        text={
          <>
            Put <code>data-icon-trigger</code> on the button or link around an icon and call{" "}
            <code>installIconHover</code> once. The icon then plays on hover and keyboard focus.
          </>
        }
        title="Play on hover"
      >
        <div className="relative">
          <pre className={codeClass}>
            {"useEffect(() => "}
            <Strong>installIconHover</Strong>
            {"(), []);\n\n<button "}
            <Strong>data-icon-trigger</Strong>
            {">\n  <"}
            <Strong>AnimatedBellIcon</Strong>
            {" />\n</button>"}
          </pre>
          <div className="absolute right-0 bottom-0.5">
            <CopyButton label="Copy the hover example" text={hoverExample} />
          </div>
        </div>
      </Step>
      <Step
        text={
          <>
            Call <code>playIcon</code> with the SVG element, for example after a save. It starts the
            animation from the beginning.
          </>
        }
        title="Play from code"
      >
        <div className="relative">
          <pre className={codeClass}>
            {"const icon = ref.current;\nif (icon) "}
            <Strong>playIcon</Strong>
            {"(icon);"}
          </pre>
          <div className="absolute right-0 bottom-0.5">
            <CopyButton label="Copy the playIcon example" text={playExample} />
          </div>
        </div>
      </Step>
      <Step
        text={`${stateCount} icons have a prop for a second state and move from one to the other. Click one to try it.`}
        title="Icons with a state"
      >
        <StateIcons />
      </Step>
      <Step
        text={
          <>
            The lines use <code>currentColor</code>, so an icon takes the color of the text around
            it. <code>size</code> is in pixels.
          </>
        }
        title="It uses your text color"
      >
        <div aria-hidden="true" className="pk-ink grid grid-cols-3 gap-2">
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
  );
}
