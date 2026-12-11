import { dateOf, days, series, type SeriesKey } from "./analytics-data";

type Props = {
  active: SeriesKey;
  day: number;
  x: number;
};

export function AnalyticsTooltip({ active, day, x }: Props) {
  if (day < 0) return <span aria-live="polite" className="sp-tip" />;
  const { label, unit, values } = series[active];
  const flip = day > days * 0.6;
  return (
    <span
      aria-live="polite"
      className="sp-tip"
      style={
        flip
          ? { right: `calc(${(100 - x / 6).toFixed(2)}% + 10px)` }
          : { left: `calc(${(x / 6).toFixed(2)}% + 10px)` }
      }
    >
      {dateOf(day)}
      <b>
        {values[day]}
        {unit} {label.toLowerCase()}
      </b>
    </span>
  );
}
