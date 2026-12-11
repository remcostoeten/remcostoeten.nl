import { techIconId, techIconKey, techIcons } from "./tech-icons";

type Props = {
  tools: readonly string[];
};

export function TechSprite({ tools }: Props) {
  const keys = [...new Set(tools.map(techIconKey))].filter((key) => techIcons.has(key));
  return (
    <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
      {keys.map((key) => (
        <symbol id={techIconId(key)} key={key} viewBox="0 0 24 24">
          <path d={techIcons.get(key)?.path} />
        </symbol>
      ))}
    </svg>
  );
}
