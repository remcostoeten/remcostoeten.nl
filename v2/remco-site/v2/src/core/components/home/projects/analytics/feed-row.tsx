import { feedEntries } from "./analytics-data";

type Props = {
  index: number;
  entering?: boolean;
  leaving?: boolean;
};

export function FeedRow({ index, entering = false, leaving = false }: Props) {
  const [kind, path, country] = feedEntries[index % feedEntries.length];
  return (
    <div
      className="sp-event"
      data-enter={entering ? "" : undefined}
      data-out={leaving ? "" : undefined}
    >
      <i>●</i>
      <span>{kind}</span>
      <b>{path}</b>
      <span>{country} · just now</span>
    </div>
  );
}
