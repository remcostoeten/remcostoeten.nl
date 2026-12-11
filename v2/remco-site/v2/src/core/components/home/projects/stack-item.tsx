import { cssVars } from "./css-vars";
import { techIconId, techIconKey, techIcons } from "./tech-icons";

type Props = {
  tool: string;
};

export function StackItem({ tool }: Props) {
  const key = techIconKey(tool);
  const icon = techIcons.get(key);
  return (
    <li
      aria-label={tool}
      style={cssVars({ "--c": icon ? icon.color : "var(--foreground)" })}
      tabIndex={0}
    >
      {icon ? (
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <use href={`#${techIconId(key)}`} />
        </svg>
      ) : (
        <abbr aria-hidden="true">{tool.slice(0, 2)}</abbr>
      )}
      <span aria-hidden="true" className="nm">
        <span>
          <b>{icon ? tool : tool.slice(2)}</b>
        </span>
      </span>
    </li>
  );
}
