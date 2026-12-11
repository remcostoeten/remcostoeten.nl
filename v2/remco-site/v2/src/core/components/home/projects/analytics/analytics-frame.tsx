import type { KeyboardEvent, PointerEvent, ReactNode, Ref } from "react";
import {
  axisDays,
  dateOf,
  days,
  kpis,
  noteDay,
  plotSeries,
  type Kpi,
  type SeriesKey,
} from "./analytics-data";
import { AnalyticsTooltip } from "./analytics-tooltip";

type ChartHandlers = {
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerLeave: () => void;
  onBlur: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

type Props = {
  url: string;
  active: SeriesKey;
  hoverDay: number;
  hovering: boolean;
  inView: boolean;
  online: ReactNode;
  feed: ReactNode;
  renderKpiValue: (kpi: Kpi) => ReactNode;
  onSelect?: (key: SeriesKey) => void;
  chartHandlers?: ChartHandlers;
  rootRef?: Ref<HTMLDivElement>;
  chartRef?: Ref<HTMLDivElement>;
};

export function AnalyticsFrame({
  url,
  active,
  hoverDay,
  hovering,
  inView,
  online,
  feed,
  renderKpiValue,
  onSelect,
  chartHandlers,
  rootRef,
  chartRef,
}: Props) {
  const plot = plotSeries(active);
  const point = hoverDay >= 0 ? plot.points[hoverDay] : undefined;

  return (
    <div
      aria-label="Spoar analytics preview"
      className="sp"
      role="group"
      data-in={inView ? "" : undefined}
      ref={rootRef}
    >
      <div className="sp-top">
        <span className="sp-site">
          <i className="sp-live" />
          {url}
        </span>
        <span className="sp-online">
          <b>{online}</b> online
        </span>
        <span className="sp-range">30d</span>
      </div>
      <div className="sp-kpis" role="tablist">
        {kpis.map((kpi) => (
          <button
            aria-selected={kpi.key === active}
            className="sp-kpi"
            key={kpi.key}
            onClick={onSelect ? () => onSelect(kpi.key) : undefined}
            role="tab"
            type="button"
          >
            <span>{kpi.label}</span>
            <strong>{renderKpiValue(kpi)}</strong>
            <em data-down={kpi.delta.startsWith("-") ? "" : undefined}>{kpi.delta}</em>
          </button>
        ))}
      </div>
      <div
        aria-label="Daily chart, use arrow keys to read days"
        className="sp-chart"
        data-hover={hovering && point ? "" : undefined}
        ref={chartRef}
        role="group"
        tabIndex={0}
        {...chartHandlers}
      >
        <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 600 200">
          <defs>
            <linearGradient id="sp-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" style={{ stopColor: "rgb(var(--glare))", stopOpacity: 0.14 }} />
              <stop offset="1" style={{ stopColor: "rgb(var(--glare))", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          <g className="sp-grid">
            <line x1="0" x2="600" y1="10" y2="10" />
            <line x1="0" x2="600" y1="105" y2="105" />
            <line x1="0" x2="600" y1="200" y2="200" />
          </g>
          <path className="sp-area" d={plot.areaPath} style={{ d: plot.area }} />
          <path className="sp-line" d={plot.linePath} pathLength={1} style={{ d: plot.line }} />
        </svg>
        <span className="sp-axis" style={{ top: "5%" }}>
          {plot.top}
        </span>
        <span className="sp-axis" style={{ top: "52.5%" }}>
          {Math.round(plot.top / 2)}
        </span>
        <span className="sp-axis" style={{ top: "100%" }}>
          0
        </span>
        <span className="sp-note" style={{ left: `${((noteDay / (days - 1)) * 100).toFixed(2)}%` }}>
          <span>SDK 0.4</span>
        </span>
        <span
          className="sp-cross"
          style={point ? { left: `${(point[0] / 6).toFixed(2)}%` } : undefined}
        >
          <i
            className="sp-dot"
            style={point ? { top: `${(point[1] / 2).toFixed(2)}%` } : undefined}
          />
        </span>
        <AnalyticsTooltip active={active} day={hoverDay} x={point ? point[0] : 0} />
      </div>
      <div className="sp-x">
        {axisDays.map((day) => (
          <span key={day}>{dateOf(day)}</span>
        ))}
      </div>
      <div aria-hidden="true" className="sp-feed">
        {feed}
      </div>
    </div>
  );
}
