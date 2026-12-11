export type SeriesKey = "visitors" | "views" | "sessions" | "bounce";

export type Series = {
  label: string;
  unit: "" | "%";
  values: readonly number[];
};

export type Kpi = {
  key: SeriesKey;
  label: string;
  delta: string;
};

export type FeedEntry = readonly [
  kind: "pageview" | "session" | "event",
  path: string,
  country: string,
];

const visitors = [
  6, 7, 6, 8, 9, 8, 7, 9, 11, 10, 9, 12, 13, 12, 11, 14, 16, 15, 17, 19, 18, 21, 27, 25, 22, 24, 26,
  25, 28, 31,
];

export const days = visitors.length;
export const noteDay = 21;
export const axisDays = [0, 10, 20, 29];
export const chartWidth = 600;
export const chartHeight = 200;

export const series: Readonly<Record<SeriesKey, Series>> = {
  visitors: { label: "Visitors", unit: "", values: visitors },
  views: {
    label: "Page views",
    unit: "",
    values: visitors.map((value, day) => Math.round(value * 3.1 + ((day * 7) % 5))),
  },
  sessions: {
    label: "Sessions",
    unit: "",
    values: visitors.map((value, day) => Math.round(value * 1.6 + ((day * 3) % 4))),
  },
  bounce: {
    label: "Bounce",
    unit: "%",
    values: visitors.map((_, day) => Math.round(38 - day * 0.3 + Math.sin(day * 0.7) * 2)),
  },
};

function sum(values: readonly number[]) {
  return values.reduce((total, value) => total + value, 0);
}

export const initialTotals: Readonly<Record<SeriesKey, number>> = {
  visitors: sum(series.visitors.values),
  views: sum(series.views.values),
  sessions: sum(series.sessions.values),
  bounce: 0.303,
};

export const kpis: readonly Kpi[] = [
  { key: "visitors", label: "Visitors", delta: "+38%" },
  { key: "views", label: "Page views", delta: "+41%" },
  { key: "sessions", label: "Sessions", delta: "+29%" },
  { key: "bounce", label: "Bounce", delta: "-4%" },
];

export const feedEntries: readonly FeedEntry[] = [
  ["pageview", "/projects", "NL"],
  ["pageview", "/dora", "DE"],
  ["session", "/", "US"],
  ["pageview", "/blog/local-first", "NL"],
  ["event", "copy_email", "BE"],
  ["pageview", "/skriuw", "GB"],
  ["pageview", "/", "NL"],
];

const end = Date.UTC(2026, 11, 9);
const dayFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/**
 * @name dateOf
 * @description Formats a chart day index as a short UTC date, counting back from the last day of the range.
 * @example const label = dateOf(29);
 */
export function dateOf(day: number) {
  return dayFormat.format(new Date(end - (days - 1 - day) * 86400000));
}

/**
 * @name onlineCount
 * @description Returns the simulated online visitor count after a given number of feed events.
 * @example const online = onlineCount(1);
 */
export function onlineCount(eventCount: number) {
  return 2 + ((eventCount * 5) % 4);
}

/**
 * @name plotSeries
 * @description Projects a series onto the 600 by 200 chart box and returns its points, line path, area path and
 * rounded axis maximum.
 * @example const { line, area, top } = plotSeries("visitors");
 */
export function plotSeries(key: SeriesKey) {
  const { values } = series[key];
  const top = Math.ceil((Math.max(...values) * 1.12) / 5) * 5;
  const points = values.map((value, day): [number, number] => [
    (day / (days - 1)) * chartWidth,
    chartHeight - (value / top) * 190,
  ]);
  const line = points
    .map(([x, y], index) => `${index ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${line} L${chartWidth},${chartHeight} L0,${chartHeight} Z`;
  return {
    points,
    top,
    linePath: line,
    areaPath,
    line: `path("${line}")`,
    area: `path("${areaPath}")`,
  };
}
