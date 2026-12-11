import type { KeyboardEvent, Ref } from "react";
import { cssVars } from "../css-vars";
import { captureModes, slowdown } from "./capture-data";
import { ModeIcon } from "./mode-icon";

type Props = {
  current: number;
  rootRef?: Ref<HTMLDivElement>;
  onSelect?: (index: number) => void;
  onTabKeyDown?: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
};

const termLines = [
  { top: 26, width: 52, prompt: true },
  { top: 37, width: 70, prompt: false },
  { top: 48, width: 44, prompt: false },
  { top: 59, width: 34, prompt: true },
  { top: 70, width: 62, prompt: false },
  { top: 81, width: 14, prompt: true },
] as const;

const galleryTiles = 5;

export function CaptureFrame({ current, rootRef, onSelect, onTabKeyDown }: Props) {
  const mode = captureModes[current];
  const summary = `${mode.name}: ${mode.total} ms ${mode.label}. ${mode.steps
    .map(([label, ms]) => `${label} ${ms} ms`)
    .join(", ")}.`;

  return (
    <div className="kk" data-mode={mode.name.toLowerCase()} ref={rootRef}>
      <div className="kk-top">
        <svg
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.5"
          viewBox="0 0 16 16"
        >
          <path d="M2 5.5V3a1 1 0 0 1 1-1h2.5M10.5 2H13a1 1 0 0 1 1 1v2.5M14 10.5V13a1 1 0 0 1-1 1h-2.5M5.5 14H3a1 1 0 0 1-1-1v-2.5" />
          <circle cx="8" cy="8" fill="currentColor" r="1.6" stroke="none" />
        </svg>
        <b>kiekje</b>
        <span>
          <span className="kk-looping">capture modes</span>
          <span className="kk-paused">paused on hover</span>
        </span>
        <span className="kk-ver">0.1.0-alpha.13</span>
      </div>
      <div aria-label="Capture modes" className="kk-modes" role="tablist">
        <span
          aria-hidden="true"
          className="kk-ind"
          style={{ transform: `translateX(${current * 100}%)` }}
        />
        {captureModes.map((item, index) => (
          <button
            aria-selected={index === current}
            className="kk-mode"
            key={item.name}
            onClick={onSelect ? () => onSelect(index) : undefined}
            onKeyDown={onTabKeyDown ? (event) => onTabKeyDown(event, index) : undefined}
            role="tab"
            tabIndex={index === current ? 0 : -1}
            type="button"
          >
            <strong>
              <ModeIcon name={item.name} />
              {item.name}
            </strong>
            <kbd>{item.key}</kbd>
          </button>
        ))}
      </div>
      <div className="kk-body" role="tabpanel">
        <p className="sr-only">{summary}</p>
        <div aria-hidden="true" className="kk-stage">
          <div className="kk-mon kk-mon-a">
            <div className="kk-w kk-web">
              <span className="kk-w-bar" />
              <span className="kk-hero" />
              <span className="kk-l kk-l1" />
              <span className="kk-l kk-l2" />
              <span className="kk-l kk-l3" />
              <span className="kk-cta" />
              <span className="kk-c kk-c1" />
              <span className="kk-c kk-c2" />
              <span className="kk-c kk-c3" />
            </div>
            <div className="kk-w kk-term">
              <span className="kk-w-bar" />
              {termLines.map((line) => (
                <span
                  className="kk-t"
                  data-dim={line.prompt ? undefined : ""}
                  data-prompt={line.prompt ? "" : undefined}
                  key={line.top}
                  style={{ top: `${line.top}%`, width: `${line.width}%` }}
                />
              ))}
            </div>
            <div className="kk-panel">
              <span className="kk-tray">
                <span />
              </span>
            </div>
            <div className="kk-dim" />
            <div
              className="kk-hot"
              data-hot="web"
              style={{ left: "6%", top: "9%", width: "52%", height: "58%" }}
            >
              <span className="kk-hot-flash" />
              <b>Firefox</b>
            </div>
            <div
              className="kk-hot"
              data-hot="term"
              style={{ left: "42%", top: "33%", width: "51%", height: "54%" }}
            >
              <span className="kk-hot-flash" />
              <b>Konsole</b>
            </div>
            <div className="kk-sel">
              <div className="kk-sel-clip">
                <span className="kk-sel-flash" />
                <span className="kk-sel-tl" />
                <span className="kk-sel-r" />
                <span className="kk-sel-b" />
              </div>
              <div className="kk-sel-tag">
                <b>1240 × 760</b>
              </div>
              <div className="kk-sel-handles">
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
            <div className="kk-chip">frozen</div>
            <div className="kk-sweep" />
            <div className="kk-flash" />
          </div>
          <div className="kk-mon kk-mon-b">
            <div className="kk-w kk-gal">
              <span className="kk-w-bar" />
              <div className="kk-gal-grid">
                <span className="kk-slot" />
                {Array.from({ length: galleryTiles }, (_, index) => (
                  <span key={index} />
                ))}
              </div>
            </div>
            <div className="kk-panel" />
            <div className="kk-dim" />
            <div className="kk-sweep" />
            <div className="kk-flash" />
          </div>
          <div className="kk-ghost" />
          <div className="kk-stitch">
            <div className="kk-stitch-row">
              <i />
              <i />
            </div>
            <div className="kk-stitch-bar">
              <i />
            </div>
            <div className="kk-stitch-meta">
              <b>5760 × 2160</b>
              <span>PNG</span>
            </div>
          </div>
          <div className="kk-ptr">
            <div className="kk-ptr-in">
              <svg className="kk-cross" fill="none" strokeLinecap="round" viewBox="0 0 14 14">
                <path d="M7 1v12M1 7h12" stroke="#1c1917" strokeWidth="2.6" />
                <path d="M7 1v12M1 7h12" stroke="#fff" strokeWidth="1.1" />
              </svg>
              <svg className="kk-arrow" viewBox="0 0 10 14">
                <path
                  d="M1 1v10.2l2.7-2.5 1.8 4 1.7-.8-1.8-3.9H9z"
                  fill="#fff"
                  stroke="#1c1917"
                  strokeLinejoin="round"
                  strokeWidth="1"
                />
              </svg>
            </div>
          </div>
          <div className="kk-press">
            {mode.command ? (
              <code>
                <span>{mode.command}</span>
              </code>
            ) : (
              mode.keys?.map((key) => <kbd key={key}>{key}</kbd>)
            )}
          </div>
          <div className="kk-toast">
            <svg
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
              viewBox="0 0 12 12"
            >
              <path d="M2.2 6.4 4.8 9l5-6" />
            </svg>
            Copied <small>{mode.result}</small>
          </div>
        </div>
        <div aria-hidden="true" className="kk-total">
          <b data-ms-wrap="">
            <span data-ms="">0</span>
            <small>ms</small>
          </b>
          <span>{mode.label}</span>
        </div>
        <div aria-hidden="true" className="kk-run" data-run="">
          {mode.steps.map(([label, length]) => (
            <span
              className="kk-seg"
              key={`${mode.name}-${label}`}
              style={cssVars({ "--t": `${length * slowdown}ms` }, { flex: `${length} 0 0` })}
            >
              <span />
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="kk-now">
          <span>
            <span data-idx="" />
            <span data-step=""> </span>
          </span>
          <span data-step-ms="" />
        </div>
        <div className="kk-note">
          <span>Plasma 6 lab run, 4K</span>
          <span>played {slowdown}x slower</span>
        </div>
      </div>
    </div>
  );
}
