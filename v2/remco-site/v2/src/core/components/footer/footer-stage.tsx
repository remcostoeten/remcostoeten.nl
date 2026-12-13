"use client";

import { useEffect, useRef } from "react";
import type { LemmerWeather } from "@/types/semantics";

type Props = {
  children: React.ReactNode;
  summary: string | null;
  weather: LemmerWeather | null;
};

export function FooterStage({ children, summary, weather }: Props) {
  const spaceRef = useRef<HTMLElement>(null);
  const footRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLElement>(null);
  const readoutRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const space = spaceRef.current;
    const foot = footRef.current;
    const canvas = canvasRef.current;
    const inner = innerRef.current;
    const clock = clockRef.current;
    const readout = readoutRef.current;
    if (!space || !foot || !canvas || !inner || !clock || !readout) return;

    let destroy: (() => void) | null = null;
    let cancelled = false;

    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        near.disconnect();
        void import("./lemmer-scene").then(({ createLemmerScene }) => {
          if (cancelled) return;
          destroy = createLemmerScene({ space, foot, canvas, inner, clock, readout, weather });
        });
      },
      { rootMargin: "600px 0px" },
    );
    near.observe(space);

    return () => {
      cancelled = true;
      near.disconnect();
      destroy?.();
    };
  }, [weather]);

  return (
    <footer aria-label="Footer" className="lm-space" ref={spaceRef}>
      <div className="lm-foot" ref={footRef}>
        <canvas
          aria-label="Lemmer at night: the Woudagemaal steam pumping station on the IJsselmeer, skûtsjes racing under the moon, the Frisian flag on the pier and a white drawbridge in town, in the weather Lemmer has right now"
          ref={canvasRef}
          role="img"
        />
        <div className="lm-fade" />
        <div className="lm-in" ref={innerRef}>
          <div className="lm-bot">
            {children}
            <span className="lm-now">
              <button
                className="lm-wx"
                hidden={!weather}
                ref={readoutRef}
                title="Live weather in Lemmer. Press to preview other weather."
                type="button"
              >
                {summary}
              </button>
              <span>
                Lemmer · <b ref={clockRef}>00:00</b>
              </span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
