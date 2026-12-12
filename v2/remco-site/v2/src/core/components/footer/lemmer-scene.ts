import type { LemmerWeather } from "@/types/semantics";
import { createLemmerSky } from "./lemmer-sky";
import {
  calm,
  describeWeather,
  easeConditions,
  moonPhase,
  previews,
  ramp,
  toConditions,
  type Conditions,
} from "./lemmer-weather";

type SceneNodes = {
  space: HTMLElement;
  foot: HTMLElement;
  canvas: HTMLCanvasElement;
  inner: HTMLElement;
  clock: HTMLElement;
  readout: HTMLButtonElement;
};

type HouseType = "klok" | "tuit" | "lijst" | "zadel" | "step";

type Pane = {
  x: number;
  y: number;
  w: number;
  h: number;
  on: boolean;
  a: number;
  lv: number;
  f: number;
  c: number;
  rank: number;
  mine: boolean;
};

type Shape = {
  x: number;
  w: number;
  h: number;
  gh: number;
  type: HouseType;
};

type House = Shape & {
  shade: string;
  wins: Pane[];
  doorX: number;
  chimney: number;
};

type BackPane = {
  x: number;
  y: number;
  w: number;
  h: number;
  a: number;
  rank: number;
};

type BackHouse = Shape & {
  shade: string;
  wins: BackPane[];
};

type Star = { x: number; y: number; a: number; p: number };
type Turbine = { x: number; s: number; hub: number; blade: number; phase: number; rate: number };
type Racer = { x: number; v: number; h: number };
type Dash = { x: number; y: number; w: number; p: number };
type Boat = { x: number; len: number; mast: number };
type Ripple = { x: number; y: number; t: number; amp: number };
type Puff = { x: number; y: number; t: number };
type Shooting = { x: number; y: number; t: number };
type Sailer = {
  sprite: HTMLCanvasElement;
  len: number;
  mast: number;
  width: number;
  height: number;
  wl: number;
  ox: number;
};

const H = 440;
const BASE = 262;
const EDGE = 278;
const ROAD = EDGE - 3;
const LANE = EDGE + 76;
const OPEN = 1.2;
const PORTAL = 44;
const HORIZON = BASE - 12;
const HOUSE_TYPES: HouseType[] = [
  "klok",
  "tuit",
  "lijst",
  "zadel",
  "klok",
  "zadel",
  "step",
  "tuit",
  "zadel",
];
const FRAME_MS = 1000 / 30;
const SMOOTH_COST_MS = 8;
const SCROLL_SETTLE_MS = 400;
const WEATHER_SETTLE_MS = 3000;
const RIPPLE_MS = 2400;
const LIVE_FROM = 0.35;
const BACK_TYPES: HouseType[] = ["klok", "tuit", "zadel", "lijst", "zadel", "step"];

function makeRand(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smooth(from: number, to: number, value: number) {
  const k = clamp((value - from) / (to - from));
  return k * k * (3 - 2 * k);
}

/**
 * @name createLemmerScene
 * @description Starts the hand-drawn Lemmer night scene in the footer canvas. It renders only while the footer is on screen and the tab is visible, holds still until a third of it has been revealed, runs at 30 frames per second once scrolling stops, draws a single still frame under reduced motion, keeps the footer clock in sync and draws the weather Lemmer has right now. Pressing the readout previews other weather.
 * @example
 * const destroy = createLemmerScene({ space, foot, canvas, inner, clock, readout });
 * destroy();
 */
export function createLemmerScene({ space, foot, canvas, inner, clock, readout }: SceneNodes) {
  const ctx = canvas.getContext("2d");
  const off = document.createElement("canvas");
  const oc = off.getContext("2d");
  if (!ctx || !oc) return () => undefined;

  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reduceQuery.matches;
  const seed = (Math.random() * 2 ** 32) >>> 0;
  const timeFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Amsterdam",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const clockNow = { h: 0, m: 0, hm: "00:00" };
  const bridge = { a: OPEN };
  const bike = { x: 0, pedal: 0 };
  const sailer = { x: 0, wake: 0 };
  const ripples: Ripple[] = [];
  const smoke: Puff[] = [];
  let W = 0;
  let S = 1;
  let cssW = 0;
  let dpr = 1;
  let rand = makeRand(seed);
  let houses: House[] = [];
  let backHouses: BackHouse[] = [];
  let stars: Star[] = [];
  let turbines: Turbine[] = [];
  let moored: Boat[] = [];
  let myWin: Pane | null = null;
  let gap: { x: number; w: number } | null = null;
  let gemaal = { x: 0, w: 132 };
  let lake: { end: number } | null = null;
  let flag: { x: number; tex: HTMLCanvasElement } | null = null;
  let moon = { x: 0, y: 0 };
  let racers: Racer[] = [];
  let shimmer: Dash[] = [];
  let church = { x: 0 };
  let sail: Sailer | null = null;
  let visible = false;
  let raf = 0;
  let last = 0;
  let revealP = 0;
  let homeLit = false;
  let flickerTimer = 0;
  let clockTimer = 0;
  let smokeAt = 0;
  let shooting: Shooting | null = null;
  let nextShoot = Number.POSITIVE_INFINITY;
  let lift = { far: 0, back: 0, front: 0 };
  let lastRipple = { x: -99, y: -99, t: 0 };
  let splashed = false;
  let flipK = 0;
  let scrollQueued = false;
  let scrolledAt = Number.NEGATIVE_INFINITY;
  let awakeUntil = 0;
  let paintedAt = 0;
  let cost = 0;
  const sky = createLemmerSky();
  const request = new AbortController();
  const phase = moonPhase(new Date());
  const moonlight = (1 - Math.cos(phase * Math.PI * 2)) / 2;
  const drawn: Conditions = { ...calm };
  const air = { blow: calm.wind, drift: 0, side: 1, spin: 0, flap: 0 };
  let target: Conditions = calm;
  let live: LemmerWeather | null = null;
  let preview = -1;

  function readClock() {
    const parts = timeFmt.formatToParts(new Date());
    const hour = parts.find((part) => part.type === "hour")?.value ?? "00";
    const minute = parts.find((part) => part.type === "minute")?.value ?? "00";
    clockNow.h = Number(hour);
    clockNow.m = Number(minute);
    clockNow.hm = `${hour}:${minute}`;
  }

  function litChance() {
    const hour = clockNow.h;
    if (hour >= 18 && hour < 23) return 0.46;
    if (hour >= 23 || hour < 1) return 0.26;
    if (hour < 6) return 0.08;
    if (hour < 9) return 0.3;
    return 0.16;
  }

  function makeHouse(x: number, w: number, forced?: HouseType, isMine = false): House {
    const type = forced ?? HOUSE_TYPES[Math.floor(rand() * HOUSE_TYPES.length)];
    const floors = isMine ? 3 : 2 + Math.floor(rand() * 2) + (rand() < 0.18 ? 1 : 0);
    const fh = 25;
    const h = fh * floors + (isMine ? 6 : Math.floor(rand() * 7));
    const gh = type === "lijst" ? 0 : type === "zadel" ? 20 + rand() * 9 : 16 + rand() * 12;
    const shade = ["#1a1a1a", "#1d1c1c", "#1b1a1a", "#1f1f1f", "#191818"][Math.floor(rand() * 5)];
    const cols = type === "zadel" ? (w >= 70 ? 4 : 3) : w >= 58 ? 3 : 2;
    const chance = litChance();
    const wins: Pane[] = [];
    function win(fields: Pick<Pane, "x" | "y" | "w" | "h" | "on" | "a" | "f" | "c">): Pane {
      return { ...fields, lv: 0, rank: 0, mine: false };
    }
    for (let f = 1; f < floors; f++) {
      const spacing = (w - cols * 7) / (cols + 1);
      for (let c = 0; c < cols; c++) {
        const on = !isMine && rand() < chance;
        wins.push(
          win({
            x: x + spacing + c * (7 + spacing),
            y: BASE - f * fh - 18,
            w: 7,
            h: 12,
            on,
            a: 0.2 + rand() * 0.32,
            f,
            c,
          }),
        );
      }
    }
    if (!isMine && rand() < 0.45) {
      const on = rand() < chance;
      wins.push(
        win({
          x: x + w * 0.52,
          y: BASE - 17,
          w: Math.round(Math.min(16, w * 0.3)),
          h: 10,
          on,
          a: 0.16 + rand() * 0.24,
          f: 0,
          c: 9,
        }),
      );
    }
    if (type === "zadel") {
      const on = rand() < chance * 0.7;
      wins.push(
        win({
          x: x + w / 2 - 3,
          y: BASE - h - gh * 0.66,
          w: 6,
          h: 6,
          on,
          a: 0.16 + rand() * 0.2,
          f: floors,
          c: 0,
        }),
      );
    } else if (gh > 20) {
      const on = rand() < chance * 0.6;
      wins.push(
        win({
          x: x + w / 2 - 3,
          y: BASE - h - gh * 0.6,
          w: 6,
          h: 8,
          on,
          a: 0.16 + rand() * 0.2,
          f: floors,
          c: 0,
        }),
      );
    }
    return {
      x,
      w,
      h,
      gh,
      type,
      shade,
      wins,
      doorX: x + w * 0.18,
      chimney: x + w * (rand() < 0.5 ? 0.3 : 0.7),
    };
  }

  function build() {
    rand = makeRand(seed);
    houses = [];
    const mw = 60;
    const mine = makeHouse(Math.round(W / 2 - mw / 2), mw, "klok", true);
    myWin = mine.wins.find((win) => win.f === 2 && win.c === 1) ?? null;
    if (myWin) {
      myWin.mine = true;
      myWin.on = homeLit;
    }
    houses.push(mine);
    lake = W >= 560 ? { end: Math.round(W * 0.2) } : null;
    gemaal = { x: lake ? lake.end + 4 : 6, w: 132 };
    const townStart = gemaal.x + gemaal.w + 4;
    let x = mine.x;
    while (x > townStart) {
      let w = 42 + Math.floor(rand() * 34);
      if (x - w < townStart) w = x - townStart;
      if (w < 24) break;
      x -= w;
      houses.unshift(makeHouse(x, w));
    }
    x = mine.x + mine.w;
    gap = null;
    let placed = 0;
    const before = W < 560 ? 1 : 3;
    while (x < W + 60) {
      if (!gap && placed === before) {
        gap = { x, w: 96 };
        x += gap.w;
        continue;
      }
      const w = 42 + Math.floor(rand() * 34);
      houses.push(makeHouse(x, w));
      x += w;
      placed++;
    }
    backHouses = [];
    for (let bx = -W * 0.2; bx < W * 1.2;) {
      const w = 34 + Math.floor(rand() * 30);
      const floors = 3 + Math.floor(rand() * 3);
      const h = floors * 25;
      const wins: BackPane[] = [];
      for (let f = 1; f < floors; f++) {
        for (let c = 0; c < 2; c++) {
          if (rand() > litChance() * 0.5) continue;
          wins.push({
            x: bx + w * (c ? 0.6 : 0.22),
            y: BASE - f * 25 - 15,
            w: 6,
            h: 9,
            a: 0.08 + rand() * 0.14,
            rank: Math.min(1, Math.abs(bx - W / 2) / Math.max(1, W / 2)),
          });
        }
      }
      if (W / 2 + (bx + w - W / 2) * 0.8 < townStart - 20) {
        bx += w;
        continue;
      }
      backHouses.push({
        x: bx,
        w,
        h,
        gh: 14 + rand() * 12,
        type: BACK_TYPES[Math.floor(rand() * BACK_TYPES.length)],
        shade: ["#141313", "#151414", "#131212"][Math.floor(rand() * 3)],
        wins,
      });
      bx += w;
    }
    stars = Array.from({ length: Math.round(W / 24) }, () => ({
      x: rand() * W,
      y: 40 + rand() * 110,
      a: 0.06 + rand() * 0.26,
      p: rand() * 6.28,
    }));
    church = { x: Math.round(W * (W < 560 ? 0.8 : 0.7)) };
    turbines = [];
    racers = [];
    shimmer = [];
    moon = lake ? { x: Math.round(lake.end * 0.4), y: 70 } : { x: Math.round(W * 0.42), y: 128 };
    if (lake) {
      const count = Math.max(3, Math.round(lake.end / 58));
      for (let i = 0; i < count; i++) {
        const s = 0.66 - i * 0.03;
        turbines.push({
          x: 16 + (i * (lake.end - 74)) / (count - 1),
          s,
          hub: -76 * s,
          blade: 27 * s,
          phase: rand() * 6.28,
          rate: 0.85 + rand() * 0.18,
        });
      }
      for (let i = 0; i < 4; i++) {
        racers.push({
          x: rand() * lake.end,
          v: (rand() < 0.5 ? -1 : 1) * (3 + rand() * 4),
          h: 13 + rand() * 8,
        });
      }
      for (let i = 0; i < Math.round(lake.end / 9); i++) {
        shimmer.push({ x: rand() * lake.end, y: rand(), w: 3 + rand() * 9, p: rand() * 6.28 });
      }
    }
    flag = { x: lake ? lake.end - 24 : gemaal.x + gemaal.w + 10, tex: makeFlag() };
    moored =
      W < 560
        ? [{ x: 6, len: 92, mast: 132 }]
        : [
            { x: Math.round(W * 0.33), len: 104, mast: 150 },
            { x: Math.round(W * 0.545), len: 90, mast: 134 },
          ];
    const centre = mine.x + mine.w / 2;
    for (const house of houses) {
      for (const win of house.wins) {
        win.rank = win.mine ? 0 : Math.min(1, Math.abs(win.x - centre) / Math.max(1, W / 2)) * 0.9;
      }
    }
    bike.x = gap ? gap.x - 150 : -40;
    sailer.x = W * 0.12;
    sail = makeSailer();
  }

  function facade(c: CanvasRenderingContext2D, house: Shape) {
    const { x, w, gh } = house;
    const top = BASE - house.h;
    c.moveTo(x, BASE);
    c.lineTo(x, top);
    if (house.type === "step") {
      const sw = w / 6;
      const sh = gh / 3;
      c.lineTo(x, top - sh);
      c.lineTo(x + sw, top - sh);
      c.lineTo(x + sw, top - sh * 2);
      c.lineTo(x + sw * 2, top - sh * 2);
      c.lineTo(x + sw * 2, top - gh);
      c.lineTo(x + w - sw * 2, top - gh);
      c.lineTo(x + w - sw * 2, top - sh * 2);
      c.lineTo(x + w - sw, top - sh * 2);
      c.lineTo(x + w - sw, top - sh);
      c.lineTo(x + w, top - sh);
    } else if (house.type === "klok") {
      c.bezierCurveTo(
        x + w * 0.06,
        top - gh * 0.6,
        x + w * 0.3,
        top - gh * 0.45,
        x + w * 0.3,
        top - gh,
      );
      c.lineTo(x + w * 0.7, top - gh);
      c.bezierCurveTo(x + w * 0.7, top - gh * 0.45, x + w * 0.94, top - gh * 0.6, x + w, top);
    } else if (house.type === "tuit") {
      c.lineTo(x + w * 0.4, top - gh);
      c.lineTo(x + w * 0.6, top - gh);
    } else if (house.type === "zadel") {
      c.lineTo(x - 3, top);
      c.lineTo(x + w * 0.24, top - gh);
      c.lineTo(x + w * 0.76, top - gh);
      c.lineTo(x + w + 3, top);
    } else {
      c.lineTo(x - 2, top);
      c.lineTo(x - 2, top - 6);
      c.lineTo(x + w + 2, top - 6);
      c.lineTo(x + w + 2, top);
    }
    c.lineTo(x + w, top);
    c.lineTo(x + w, BASE);
    c.closePath();
  }

  function snowCap(c: CanvasRenderingContext2D, house: Shape, depth: number, tone: string) {
    if (drawn.lying < 0.02) return;
    c.save();
    c.translate(0, -depth * drawn.lying);
    c.beginPath();
    facade(c, house);
    c.fillStyle = `rgba(${tone},${(0.9 * drawn.lying).toFixed(3)})`;
    c.fill();
    c.restore();
  }

  function drawFront(c: CanvasRenderingContext2D, k: number) {
    for (const house of houses) {
      const top = BASE - house.h;
      snowCap(c, house, 2.4, "196,202,214");
      c.beginPath();
      facade(c, house);
      c.fillStyle = house.shade;
      c.fill();
      c.strokeStyle = "rgba(255,255,255,0.04)";
      c.lineWidth = 1;
      c.stroke();
      if (house.type === "zadel") {
        c.fillStyle = "#151414";
        c.beginPath();
        c.moveTo(house.x - 3, top);
        c.lineTo(house.x + house.w * 0.24, top - house.gh);
        c.lineTo(house.x + house.w * 0.76, top - house.gh);
        c.lineTo(house.x + house.w + 3, top);
        c.closePath();
        c.fill();
        c.fillStyle = house.shade;
        c.fillRect(house.x + house.w / 2 - 7, top - house.gh * 0.78, 14, house.gh * 0.4);
        c.fillRect(house.chimney - 2, top - house.gh - 7, 5, 9);
      } else if (house.gh > 0) {
        c.fillStyle = "rgba(255,255,255,0.05)";
        c.fillRect(house.x + house.w / 2 - 1, top - house.gh + 2, 2, 2);
      }
      c.fillStyle = "rgba(0,0,0,0.45)";
      c.fillRect(house.doorX, BASE - 15, 8, 15);
      for (const win of house.wins) {
        const target = win.on && revealP >= win.rank ? 1 : 0;
        win.lv += (target - win.lv) * k;
        c.fillStyle = "rgba(255,255,255,0.07)";
        c.fillRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2);
        c.fillStyle = "#0c0b0b";
        c.fillRect(win.x, win.y, win.w, win.h);
        if (win.lv < 0.01) continue;
        if (win.mine) {
          const glow = c.createRadialGradient(
            win.x + win.w / 2,
            win.y + win.h / 2,
            0,
            win.x + win.w / 2,
            win.y + win.h / 2,
            40,
          );
          glow.addColorStop(0, `rgba(255,214,150,${(0.3 * win.lv).toFixed(3)})`);
          glow.addColorStop(1, "rgba(255,214,150,0)");
          c.fillStyle = glow;
          c.fillRect(win.x - 40, win.y - 40, 80 + win.w, 80 + win.h);
          c.fillStyle = `rgba(255,236,200,${(0.95 * win.lv).toFixed(3)})`;
          c.fillRect(win.x, win.y, win.w, win.h);
          continue;
        }
        const alpha = win.a;
        c.fillStyle = `rgba(250,250,250,${(alpha * 0.22 * win.lv).toFixed(3)})`;
        c.fillRect(win.x - 1.5, win.y - 1.5, win.w + 3, win.h + 3);
        c.fillStyle = `rgba(250,250,250,${(alpha * win.lv).toFixed(3)})`;
        c.fillRect(win.x, win.y, win.w, win.h);
        c.fillStyle = "rgba(0,0,0,0.5)";
        c.fillRect(win.x + win.w / 2 - 0.5, win.y, 1, win.h);
      }
    }
  }

  function drawLandmarks(c: CanvasRenderingContext2D) {
    const ch = church.x;
    const shaft = BASE - 130;
    const belfry = shaft - 30;
    const lantern = belfry - 18;
    const glow = c.createRadialGradient(ch, belfry + 14, 0, ch, belfry + 14, 46);
    glow.addColorStop(0, "rgba(255,196,120,0.14)");
    glow.addColorStop(1, "rgba(255,196,120,0)");
    c.fillStyle = glow;
    c.fillRect(ch - 46, belfry - 32, 92, 92);
    c.fillStyle = "#1a1919";
    c.fillRect(ch - 11, shaft, 22, BASE - shaft);
    c.fillStyle = "#232222";
    c.fillRect(ch - 13, shaft - 2, 26, 3);
    c.fillStyle = "#1c1b1b";
    c.fillRect(ch - 8, belfry, 16, 28);
    c.fillRect(ch - 10, belfry - 1, 20, 2);
    c.fillStyle = "rgba(255,200,130,0.55)";
    for (const dx of [-5, 1.5]) {
      c.beginPath();
      c.rect(ch + dx, belfry + 8, 3.5, 14);
      c.arc(ch + dx + 1.75, belfry + 8, 1.75, Math.PI, 0);
      c.fill();
    }
    c.fillStyle = "#1d1c1c";
    c.fillRect(ch - 5.5, lantern, 11, 18);
    c.fillRect(ch - 7, lantern - 1, 14, 2);
    c.fillStyle = "rgba(255,210,150,0.5)";
    c.fillRect(ch - 1.5, lantern + 4, 3, 9);
    c.fillStyle = "#1d1c1c";
    c.beginPath();
    c.moveTo(ch - 5.5, lantern - 1);
    c.bezierCurveTo(ch - 6, lantern - 9, ch - 1.5, lantern - 9, ch, lantern - 15);
    c.bezierCurveTo(ch + 1.5, lantern - 9, ch + 6, lantern - 9, ch + 5.5, lantern - 1);
    c.closePath();
    c.fill();
    c.fillStyle = "#2a2a2a";
    c.fillRect(ch - 0.5, lantern - 26, 1, 12);
    c.fillRect(ch - 2.5, lantern - 22, 5, 1);
    c.fillStyle = "#0e0d0d";
    c.fillRect(ch - 6, shaft + 34, 3, 11);
    c.fillRect(ch + 3, shaft + 34, 3, 11);
    c.fillRect(ch - 6, shaft + 62, 3, 11);
    c.fillRect(ch + 3, shaft + 62, 3, 11);
    const cy = shaft + 16;
    c.fillStyle = "rgba(235,235,235,0.14)";
    c.beginPath();
    c.arc(ch, cy, 6, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "rgba(235,235,235,0.6)";
    c.lineWidth = 1;
    const minute = (clockNow.m / 60) * Math.PI * 2 - Math.PI / 2;
    const hour = (((clockNow.h % 12) + clockNow.m / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    c.beginPath();
    c.moveTo(ch, cy);
    c.lineTo(ch + Math.cos(minute) * 4.6, cy + Math.sin(minute) * 4.6);
    c.moveTo(ch, cy);
    c.lineTo(ch + Math.cos(hour) * 3, cy + Math.sin(hour) * 3);
    c.stroke();
  }

  function drawLighthouse(c: CanvasRenderingContext2D, t: number) {
    if (!lake) return;
    const x = lake.end - 96;
    const base = EDGE - 4;
    const top = base - 74;
    const quayStart = lake.end - 40;
    c.fillStyle = "#171616";
    c.fillRect(x - 12, base, quayStart - x + 12, EDGE - base);
    c.fillStyle = "#242424";
    c.fillRect(x - 12, base, quayStart - x + 12, 1);
    c.strokeStyle = "#3a3a3a";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x - 8, base);
    c.lineTo(x - 3.5, top);
    c.moveTo(x + 8, base);
    c.lineTo(x + 3.5, top);
    const rungs = 6;
    for (let i = 0; i < rungs; i++) {
      const y0 = base - (i * (base - top)) / rungs;
      const y1 = base - ((i + 1) * (base - top)) / rungs;
      const w0 = 8 - (4.5 * i) / rungs;
      const w1 = 8 - (4.5 * (i + 1)) / rungs;
      c.moveTo(x - w0, y0);
      c.lineTo(x + w1, y1);
      c.moveTo(x + w0, y0);
      c.lineTo(x - w1, y1);
      c.moveTo(x - w1, y1);
      c.lineTo(x + w1, y1);
    }
    c.stroke();
    c.fillStyle = "#2c2c2c";
    c.fillRect(x - 6, top - 2, 12, 2);
    const angle = reduced ? 0.6 : t * 0.9;
    const facing = Math.cos(angle);
    const lit = 0.55 + 0.45 * Math.max(0, facing);
    c.fillStyle = `rgba(255,236,190,${(0.6 + 0.4 * lit).toFixed(3)})`;
    c.fillRect(x - 3, top - 9, 6, 7);
    c.fillStyle = "#222";
    c.beginPath();
    c.moveTo(x - 4.5, top - 9);
    c.lineTo(x, top - 14);
    c.lineTo(x + 4.5, top - 9);
    c.closePath();
    c.fill();
    c.fillRect(x - 0.5, top - 18, 1, 4);
    const halo = c.createRadialGradient(x, top - 6, 0, x, top - 6, 22);
    halo.addColorStop(0, `rgba(255,236,190,${(0.28 * lit).toFixed(3)})`);
    halo.addColorStop(1, "rgba(255,236,190,0)");
    c.fillStyle = halo;
    c.fillRect(x - 22, top - 28, 44, 44);
    const reach = 230 * Math.abs(Math.sin(angle));
    const side = Math.sin(angle) >= 0 ? 1 : -1;
    if (reach > 8) {
      const beam = c.createLinearGradient(x, 0, x + side * reach, 0);
      const haze = Math.max(drawn.fog, drawn.rain * 0.5, drawn.snow * 0.5);
      beam.addColorStop(
        0,
        `rgba(255,236,190,${((0.16 + 0.34 * haze) * (0.4 + 0.6 * Math.max(0, facing))).toFixed(3)})`,
      );
      beam.addColorStop(1, "rgba(255,236,190,0)");
      c.fillStyle = beam;
      c.beginPath();
      c.moveTo(x, top - 6);
      c.lineTo(x + side * reach, top - 6 - reach * 0.07);
      c.lineTo(x + side * reach, top - 6 + reach * 0.07);
      c.closePath();
      c.fill();
    }
  }

  function drawSmoke(c: CanvasRenderingContext2D, t: number, cx: number, top: number) {
    if (!reduced && visible && t - smokeAt > 0.4) {
      smoke.push({ x: cx, y: top, t });
      smokeAt = t;
      if (smoke.length > 30) smoke.shift();
    }
    const reach = air.side * Math.max(0.3, Math.abs(drawn.across)) * (12 + air.blow * 4.2);
    const rise = 76 / (1 + air.blow / 40);
    for (const puff of smoke) {
      const age = (t - puff.t) / 11;
      if (age > 1 || age < 0) continue;
      c.fillStyle = `rgba(150,150,150,${(0.08 * (1 - age) * Math.min(1, age * 8)).toFixed(3)})`;
      c.beginPath();
      c.arc(
        puff.x + age * reach + Math.sin(age * 7 + puff.t) * 3,
        puff.y - age * rise,
        3 + age * 18,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
  }

  function drawGemaal(c: CanvasRenderingContext2D, t: number) {
    const gx = gemaal.x;
    const w = gemaal.w;
    const cx = gx + w - 20;
    const warm = 0.85 + (reduced ? 0 : Math.sin(t * 0.9) * 0.08);
    c.fillStyle = "#211915";
    c.beginPath();
    c.moveTo(cx - 8, BASE - 80);
    c.lineTo(cx - 5.5, BASE - 208);
    c.lineTo(cx + 5.5, BASE - 208);
    c.lineTo(cx + 8, BASE - 80);
    c.closePath();
    c.fill();
    c.fillStyle = "#2b201b";
    c.fillRect(cx - 7.5, BASE - 214, 15, 6);
    c.fillRect(cx - 6.5, BASE - 170, 13, 2);
    drawSmoke(c, t, cx, BASE - 216);
    c.fillStyle = "#1f1714";
    c.fillRect(gx, BASE - 54, 34, 54);
    c.fillStyle = "#171110";
    c.fillRect(gx - 2, BASE - 58, 38, 4);
    c.fillStyle = `rgba(255,224,186,${(0.42 * warm).toFixed(3)})`;
    c.fillRect(gx + 8, BASE - 42, 6, 11);
    c.fillRect(gx + 20, BASE - 42, 6, 11);
    const hx = gx + 32;
    const hw = w - 32;
    const halo = c.createRadialGradient(hx + hw / 2, BASE - 50, 0, hx + hw / 2, BASE - 50, 95);
    halo.addColorStop(0, `rgba(255,214,170,${(0.1 * warm).toFixed(3)})`);
    halo.addColorStop(1, "rgba(255,214,170,0)");
    c.fillStyle = "#261c18";
    c.fillRect(hx, BASE - 92, hw, 92);
    for (const cap of [drawn.lying > 0.02 ? 2.6 * drawn.lying : 0, 0]) {
      c.fillStyle = cap ? `rgba(196,202,214,${(0.9 * drawn.lying).toFixed(3)})` : "#18120f";
      c.beginPath();
      c.moveTo(hx - 4, BASE - 92 - cap);
      c.lineTo(hx + 12, BASE - 106 - cap);
      c.lineTo(hx + hw - 12, BASE - 106 - cap);
      c.lineTo(hx + hw + 4, BASE - 92 - cap);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "rgba(255,230,200,0.08)";
    c.fillRect(hx - 3, BASE - 94, hw + 6, 2);
    const span = (hw - 8) / 4;
    c.fillStyle = "#2e231e";
    for (let i = 0; i <= 4; i++) c.fillRect(hx + 2 + i * span, BASE - 90, 4, 90);
    for (let i = 0; i < 4; i++) {
      const wx = hx + 8 + i * span;
      const ww = span - 8;
      const top = BASE - 80;
      const bottom = BASE - 20;
      c.fillStyle = `rgba(255,222,180,${(0.5 * warm).toFixed(3)})`;
      c.beginPath();
      c.moveTo(wx, bottom);
      c.lineTo(wx, top + ww / 2);
      c.arc(wx + ww / 2, top + ww / 2, ww / 2, Math.PI, 0);
      c.lineTo(wx + ww, bottom);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(34,24,19,0.85)";
      c.fillRect(wx + ww / 2 - 0.5, top + 2, 1, bottom - top - 2);
      for (let y = top + ww / 2 + 6; y < bottom; y += 9) c.fillRect(wx, y, ww, 1);
    }
    c.fillStyle = halo;
    c.fillRect(hx - 60, BASE - 150, hw + 120, 150);
    c.fillStyle = "#1a1310";
    c.fillRect(hx, BASE - 13, hw, 13);
    c.fillStyle = "#0c0908";
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(hx + hw * (0.25 + i * 0.25), BASE, 7, Math.PI, 0);
      c.fill();
    }
  }

  function drawTurbine(
    c: CanvasRenderingContext2D,
    turbine: Turbine,
    baseY: number,
    t: number,
    blink: boolean,
  ) {
    const { x, s } = turbine;
    const hub = baseY + turbine.hub;
    c.fillStyle = "#2a2929";
    c.beginPath();
    c.moveTo(x - 1.6 * s, baseY);
    c.lineTo(x - 0.7 * s, hub);
    c.lineTo(x + 0.7 * s, hub);
    c.lineTo(x + 1.6 * s, baseY);
    c.closePath();
    c.fill();
    c.fillRect(x - 3 * s, hub - 1.6 * s, 6 * s, 3.2 * s);
    const angle = turbine.phase + air.spin * turbine.rate;
    c.fillStyle = "#302f2f";
    for (let b = 0; b < 3; b++) {
      const a = angle + b * 2.0944;
      const nx = Math.cos(a + 1.5708) * 1.3 * s;
      const ny = Math.sin(a + 1.5708) * 1.3 * s;
      c.beginPath();
      c.moveTo(x + nx, hub + ny);
      c.lineTo(x + Math.cos(a) * turbine.blade, hub + Math.sin(a) * turbine.blade);
      c.lineTo(x - nx, hub - ny);
      c.closePath();
      c.fill();
    }
    if (!blink) return;
    const glow = c.createRadialGradient(x, hub - 2 * s, 0, x, hub - 2 * s, 7);
    glow.addColorStop(0, "rgba(239,68,68,0.35)");
    glow.addColorStop(1, "rgba(239,68,68,0)");
    c.fillStyle = glow;
    c.fillRect(x - 7, hub - 9, 14, 14);
    c.fillStyle = "rgba(248,113,113,0.95)";
    c.fillRect(x - 1, hub - 2 * s - 1, 2, 2);
  }

  function drawLake(c: CanvasRenderingContext2D, t: number, dt: number) {
    if (!lake) return;
    const hy = HORIZON + lift.far * 0.5;
    const depth = EDGE - hy;
    c.save();
    c.beginPath();
    c.rect(0, 0, lake.end + 8, EDGE);
    c.clip();
    const water = c.createLinearGradient(0, hy, 0, EDGE);
    water.addColorStop(0, "#1d1c1c");
    water.addColorStop(1, "#0f0e0e");
    c.fillStyle = water;
    c.fillRect(0, hy, lake.end + 8, depth);
    c.fillStyle = "rgba(255,255,255,0.09)";
    c.fillRect(0, hy, lake.end + 8, 1);
    const glint =
      (0.15 + 0.85 * moonlight) *
      (1 - drawn.cloud * 0.85) *
      (1 - drawn.fog) *
      (1 - drawn.ice * 0.5);
    for (const dash of shimmer) {
      const a = reduced ? 0.06 : 0.04 + 0.05 * Math.sin(t * 1.4 + dash.p);
      c.fillStyle = `rgba(250,250,250,${a.toFixed(3)})`;
      c.fillRect(dash.x, hy + 3 + dash.y * (depth - 5), dash.w, 1);
    }
    for (let y = hy + 2; y < EDGE; y += 2) {
      const k = (y - hy) / depth;
      const width = 2 + k * 20;
      const a =
        0.32 * glint * (1 - k * 0.5) * (reduced ? 0.7 : 0.55 + 0.45 * Math.sin(t * 2.1 + y * 1.7));
      const jitter = reduced ? 0 : Math.sin(t * 1.3 + y * 0.9) * 2 * k;
      c.fillStyle = `rgba(240,240,232,${a.toFixed(3)})`;
      c.fillRect(
        moon.x - width / 2 + jitter,
        y,
        width * (0.45 + 0.55 * Math.abs(Math.sin(y * 2.3 + t * 0.8))),
        1,
      );
    }
    const blink = reduced || t % 2 < 1;
    for (const turbine of turbines) drawTurbine(c, turbine, hy, t, blink);
    for (const boat of racers) {
      if (!reduced) {
        boat.x += boat.v * dt * Math.min(2.6, air.blow / 14) * (1 - drawn.ice);
        if (boat.x > lake.end + 20) boat.x = -20;
        if (boat.x < -20) boat.x = lake.end + 20;
      }
      const dir = Math.sign(boat.v);
      const by = hy + 3;
      c.fillStyle = "#0a0909";
      c.fillRect(boat.x - 7, by - 2, 14, 2.5);
      c.fillStyle = "#4e3c31";
      c.beginPath();
      c.moveTo(boat.x, by - 2);
      c.lineTo(boat.x, by - boat.h);
      c.lineTo(boat.x - dir * boat.h * 0.42, by - boat.h * 0.92);
      c.lineTo(boat.x - dir * boat.h * 0.55, by - 3);
      c.closePath();
      c.fill();
      c.fillStyle = "#574439";
      c.beginPath();
      c.moveTo(boat.x + dir * 0.5, by - boat.h * 0.85);
      c.lineTo(boat.x + dir * 7, by - 2.5);
      c.lineTo(boat.x + dir * 0.5, by - 3);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function makeFlag() {
    const fw = 30;
    const fh = 20;
    const tex = document.createElement("canvas");
    tex.width = Math.round(fw * dpr);
    tex.height = Math.round(fh * dpr);
    const c = tex.getContext("2d");
    if (!c) return tex;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const step = 0.5;
    for (let y = 0; y < fh; y += step) {
      for (let x = 0; x < fw; x += step) {
        const u = (x + step / 2) / fw - (y + step / 2) / fh;
        const band = Math.min(6, Math.floor(((u + 1) / 2) * 7));
        c.fillStyle = band % 2 ? "#e4e4e4" : "#2d5db0";
        c.fillRect(x, y, step, step);
      }
    }
    c.fillStyle = "#d22f2f";
    for (const [band, count] of [
      [1, 2],
      [3, 3],
      [5, 2],
    ]) {
      const centre = -1 + (2 * band + 1) / 7;
      const from = Math.max(0.06, -centre + 0.06);
      const to = Math.min(0.94, 1 - centre - 0.06);
      for (let i = 0; i < count; i++) {
        const v = from + ((i + 0.5) / count) * (to - from);
        const px = (centre + v) * fw;
        const py = v * fh;
        c.beginPath();
        c.arc(px - 0.75, py - 0.4, 0.95, 0, Math.PI * 2);
        c.arc(px + 0.75, py - 0.4, 0.95, 0, Math.PI * 2);
        c.moveTo(px - 1.7, py);
        c.lineTo(px, py + 1.8);
        c.lineTo(px + 1.7, py);
        c.fill();
      }
    }
    return tex;
  }

  function drawFlag(c: CanvasRenderingContext2D) {
    if (!flag) return;
    const px = flag.x;
    const top = ROAD - 70;
    const { side } = air;
    const fly = ramp(2, 16, air.blow);
    const stretch = 0.45 + 0.55 * fly;
    const sag = (1 - fly) * 16;
    c.fillStyle = "#8a8a8a";
    c.fillRect(px - 0.75, top - 3, 1.5, ROAD - top + 3);
    c.beginPath();
    c.arc(px, top - 4, 1.6, 0, Math.PI * 2);
    c.fill();
    const glow = c.createRadialGradient(px + side * 15, top + 12, 0, px + side * 15, top + 12, 36);
    glow.addColorStop(0, "rgba(255,255,255,0.07)");
    glow.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = glow;
    c.fillRect(px + side * 15 - 37, top - 24, 74, 72);
    c.globalAlpha = 0.85;
    for (let i = 0; i < 30; i += 1.5) {
      const k = i / 30;
      const wave = air.flap - i * 0.3;
      const x = px + side * (1 + i * stretch) - (side < 0 ? 1.7 : 0);
      const y = top + (reduced ? 0 : Math.sin(wave) * 2.4 * k * (0.3 + fly)) + k * 2 + k * k * sag;
      const tall = 20 - k * 1.5;
      c.drawImage(flag.tex, i * dpr, 0, 1.5 * dpr, 20 * dpr, x, y, 1.7, tall);
      const shade = reduced ? 0 : Math.cos(wave) * 0.24 * k;
      if (shade > 0.01) {
        c.fillStyle = `rgba(0,0,0,${shade.toFixed(3)})`;
        c.fillRect(x, y, 1.7, tall);
      }
    }
    c.globalAlpha = 1;
  }

  function bikeSpawn() {
    return lake ? lake.end - 34 : -40;
  }

  function drawBack(c: CanvasRenderingContext2D) {
    c.save();
    c.translate(W / 2, BASE + lift.back);
    c.scale(0.8, 0.8);
    c.translate(-W / 2, -BASE);
    for (const house of backHouses) {
      snowCap(c, house, 2, "108,112,120");
      c.beginPath();
      facade(c, house);
      c.fillStyle = house.shade;
      c.fill();
      for (const win of house.wins) {
        if (revealP < win.rank) continue;
        c.fillStyle = `rgba(250,250,250,${win.a.toFixed(3)})`;
        c.fillRect(win.x, win.y, win.w, win.h);
      }
    }
    c.restore();
    const haze = c.createLinearGradient(0, BASE - 160, 0, BASE);
    haze.addColorStop(0, "rgba(24,23,23,0)");
    haze.addColorStop(1, "rgba(24,23,23,0.6)");
    c.fillStyle = haze;
    c.fillRect(0, BASE - 160, W, 160);
  }

  function drawBridge(c: CanvasRenderingContext2D, span: { x: number; w: number }) {
    const hx = span.x + 3;
    const length = span.w - 6;
    const a = bridge.a;
    c.fillStyle = "#0d0c0c";
    c.beginPath();
    c.moveTo(span.x, EDGE);
    c.lineTo(span.x + 22, BASE - 8);
    c.lineTo(span.x + span.w - 22, BASE - 8);
    c.lineTo(span.x + span.w, EDGE);
    c.closePath();
    c.fill();
    c.strokeStyle = "#222121";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(span.x + 0.5, EDGE);
    c.lineTo(span.x + 22.5, BASE - 8);
    c.moveTo(span.x + span.w - 0.5, EDGE);
    c.lineTo(span.x + span.w - 22.5, BASE - 8);
    c.stroke();
    c.fillStyle = "rgba(250,250,250,0.05)";
    for (let i = 0; i < 4; i++) c.fillRect(span.x + 30 + i * 11, BASE - 4 + (i % 2) * 5, 5, 1);
    const white = "#a6a6a6";
    c.fillStyle = white;
    c.fillRect(hx - 2, ROAD - PORTAL - 2, 2.5, PORTAL + 2);
    c.fillRect(hx + 3, ROAD - PORTAL - 2, 2, PORTAL + 2);
    c.fillRect(hx - 3, ROAD - PORTAL - 4, 9, 2.5);
    c.save();
    c.translate(hx, ROAD - PORTAL);
    c.rotate(-a);
    c.beginPath();
    c.moveTo(-length * 0.48, -2);
    c.lineTo(length, -0.75);
    c.lineTo(length, 0.75);
    c.lineTo(-length * 0.48, 2);
    c.closePath();
    c.fill();
    c.fillStyle = "#5e5e5e";
    c.fillRect(-length * 0.48 - 2, 2, 10, 9);
    c.restore();
    const ex = hx + Math.cos(a) * length;
    const ey = Math.sin(a) * length;
    c.fillStyle = "#8c8c8c";
    c.fillRect(ex - 0.5, ROAD - PORTAL - ey, 1, PORTAL);
    c.save();
    c.translate(hx, ROAD);
    c.rotate(-a);
    c.fillStyle = white;
    c.fillRect(0, 0, length, 3);
    c.fillStyle = "#8c8c8c";
    c.fillRect(0, -8, length, 1);
    for (let i = 0; i <= length; i += 18) c.fillRect(i, -8, 1, 8);
    c.restore();
    if (a > 0.05) {
      c.fillStyle = "rgba(239,68,68,0.9)";
      c.fillRect(hx - 8, ROAD - 26, 2, 2);
    }
  }

  function drawQuay(c: CanvasRenderingContext2D, t: number) {
    const quayStart = lake ? lake.end - 40 : 0;
    c.fillStyle = "#161616";
    if (gap) {
      c.fillRect(quayStart, BASE, gap.x - quayStart, EDGE - BASE);
      c.fillRect(gap.x + gap.w, BASE, W - gap.x - gap.w, EDGE - BASE);
    } else c.fillRect(quayStart, BASE, W - quayStart, EDGE - BASE);
    c.fillStyle = "#262626";
    c.fillRect(quayStart, BASE, W - quayStart, 1);
    c.fillRect(quayStart, BASE, 1, EDGE - BASE);
    c.fillStyle = "#202020";
    c.fillRect(quayStart, EDGE - 1, W - quayStart, 1);
    if (drawn.lying > 0.02) {
      c.fillStyle = `rgba(176,182,194,${(0.2 * drawn.lying).toFixed(3)})`;
      c.fillRect(quayStart, BASE, W - quayStart, EDGE - BASE);
      c.fillStyle = `rgba(196,202,214,${(0.7 * drawn.lying).toFixed(3)})`;
      c.fillRect(quayStart, BASE - 1, W - quayStart, 1.6);
    }
    if (gap) drawBridge(c, gap);
    c.fillStyle = "#2e2e2e";
    for (let x = (W / 2) % 28; x < W; x += 28) {
      if (x < quayStart + 4 || (gap && x > gap.x - 6 && x < gap.x + gap.w + 4)) continue;
      c.fillRect(x, EDGE - 7, 3, 6);
      c.fillRect(x - 0.5, EDGE - 8, 4, 1.5);
    }
    for (let x = (W / 2 + 90) % 210; x < W; x += 210) {
      if (x < quayStart + 40 || (gap && x > gap.x - 12 && x < gap.x + gap.w + 10)) continue;
      c.fillStyle = "#2a2a2a";
      c.fillRect(x, ROAD - 34, 1.5, 34);
      const glow = c.createRadialGradient(x + 0.75, ROAD - 37, 0, x + 0.75, ROAD - 37, 30);
      glow.addColorStop(0, `rgba(250,250,250,${(0.13 + 0.2 * drawn.fog).toFixed(3)})`);
      glow.addColorStop(1, "rgba(250,250,250,0)");
      c.fillStyle = glow;
      c.fillRect(x - 30, ROAD - 67, 61, 60);
      c.fillStyle = "rgba(250,250,250,0.75)";
      c.fillRect(x - 1.5, ROAD - 40, 4.5, 5);
      c.fillStyle = "#2a2a2a";
      c.fillRect(x - 2.5, ROAD - 41.5, 6.5, 1.5);
    }
    drawLighthouse(c, t);
    drawFlag(c);
    c.globalAlpha = clamp((bike.x - bikeSpawn()) / 24);
    drawBike(c, bike.x, bike.pedal);
    c.globalAlpha = 1;
    for (const boat of moored) {
      drawSkutsje(c, boat.x, EDGE + 1, boat.len, boat.mast, false);
      drawTop(c, boat.x + boat.len * 0.64, EDGE + 1 - boat.mast);
    }
  }

  function drawBike(c: CanvasRenderingContext2D, bx: number, pedal: number) {
    const wy = ROAD - 4.5;
    c.strokeStyle = "#5c5c5c";
    c.lineWidth = 1;
    c.beginPath();
    c.arc(bx, wy, 4.5, 0, Math.PI * 2);
    c.moveTo(bx + 19, wy);
    c.arc(bx + 14.5, wy, 4.5, 0, Math.PI * 2);
    c.moveTo(bx, wy);
    c.lineTo(bx + 5, wy - 8);
    c.lineTo(bx + 7, wy);
    c.closePath();
    c.moveTo(bx + 5, wy - 8);
    c.lineTo(bx + 12, wy - 8);
    c.lineTo(bx + 7, wy);
    c.moveTo(bx + 11.5, wy - 10);
    c.lineTo(bx + 14.5, wy);
    c.moveTo(bx + 10.5, wy - 10.5);
    c.lineTo(bx + 13.5, wy - 10.5);
    c.stroke();
    const hipX = bx + 5;
    const hipY = wy - 10;
    c.strokeStyle = "#6e6e6e";
    c.lineWidth = 1.4;
    c.beginPath();
    for (const offset of [0, Math.PI]) {
      const px = bx + 7 + Math.cos(pedal + offset) * 3;
      const py = wy + Math.sin(pedal + offset) * 3;
      c.moveTo(hipX, hipY);
      c.lineTo((hipX + px) / 2 + 2.5, (hipY + py) / 2 - 1.5);
      c.lineTo(px, py);
    }
    c.moveTo(hipX, hipY);
    c.lineTo(bx + 8, wy - 19);
    c.lineTo(bx + 12, wy - 11);
    c.stroke();
    c.fillStyle = "#6e6e6e";
    c.beginPath();
    c.arc(bx + 8.8, wy - 22, 2.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(250,250,250,0.9)";
    c.fillRect(bx + 14, wy - 7.5, 1.5, 1.5);
  }

  function drawSkutsje(
    c: CanvasRenderingContext2D,
    x: number,
    wl: number,
    len: number,
    mast: number,
    sailing: boolean,
  ) {
    const mx = x + len * 0.64;
    c.strokeStyle = "#4a4a4a";
    c.lineWidth = 1;
    if (sailing) {
      c.fillStyle = "#3d3029";
      c.beginPath();
      c.moveTo(mx - 1, wl - 11);
      c.lineTo(mx - 1, wl - mast * 0.8);
      c.lineTo(mx - len * 0.36, wl - mast * 0.95);
      c.quadraticCurveTo(mx - len * 0.42, wl - mast * 0.48, mx - len * 0.57, wl - 13);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(0,0,0,0.22)";
      c.beginPath();
      for (let i = 1; i < 4; i++) {
        const y = wl - 13 - (mast * 0.7 * i) / 4;
        c.moveTo(mx - 1, y);
        c.lineTo(mx - len * (0.42 + i * 0.01), y - 6 - i * 2);
      }
      c.stroke();
      c.fillStyle = "#463830";
      c.beginPath();
      c.moveTo(mx + 1, wl - mast * 0.76);
      c.lineTo(x + len - 3, wl - 8);
      c.lineTo(mx + 6, wl - 10);
      c.closePath();
      c.fill();
      c.strokeStyle = "#4a4a4a";
      c.beginPath();
      c.moveTo(mx, wl - mast * 0.8);
      c.lineTo(mx - len * 0.37, wl - mast * 0.96);
      c.moveTo(mx, wl - 11);
      c.lineTo(mx - len * 0.6, wl - 13);
      c.stroke();
    } else {
      c.beginPath();
      c.moveTo(mx, wl - 14);
      c.lineTo(mx - len * 0.56, wl - 16);
      c.moveTo(mx, wl - 20);
      c.lineTo(mx - len * 0.34, wl - 23);
      c.stroke();
      c.fillStyle = "#30261f";
      c.beginPath();
      c.moveTo(mx - 2, wl - 14);
      c.quadraticCurveTo(mx - len * 0.28, wl - 23, mx - len * 0.55, wl - 17);
      c.lineTo(mx - len * 0.55, wl - 14.5);
      c.closePath();
      c.fill();
    }
    c.fillStyle = "#3a3a3a";
    c.fillRect(mx - 0.75, wl - mast, 1.5, mast - 7);
    c.fillStyle = "#0f0f0f";
    c.beginPath();
    c.moveTo(x + 3, wl - 8);
    c.quadraticCurveTo(x + len * 0.5, wl - 5, x + len - 8, wl - 8);
    c.quadraticCurveTo(x + len + 3, wl - 10, x + len + 1, wl - 2);
    c.quadraticCurveTo(x + len - 3, wl + 3, x + len - 14, wl + 3);
    c.lineTo(x + 10, wl + 3);
    c.quadraticCurveTo(x - 2, wl + 2, x + 3, wl - 8);
    c.closePath();
    c.fill();
    c.strokeStyle = "#333";
    c.beginPath();
    c.moveTo(x + 4, wl - 7.5);
    c.quadraticCurveTo(x + len * 0.5, wl - 4.5, x + len - 8, wl - 7.5);
    c.stroke();
    c.fillStyle = "#171717";
    c.fillRect(x + 9, wl - 12, 20, 5);
    c.fillStyle = "rgba(250,250,250,0.5)";
    c.fillRect(x + 13, wl - 11, 3, 2);
    c.fillStyle = "#151515";
    c.strokeStyle = "#2b2b2b";
    c.beginPath();
    c.ellipse(mx + 3, wl - 2, 10, 4.5, 0.1, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }

  function drawTop(c: CanvasRenderingContext2D, mx: number, top: number) {
    const glow = c.createRadialGradient(mx, top, 0, mx, top, 16);
    glow.addColorStop(0, "rgba(250,250,250,0.16)");
    glow.addColorStop(1, "rgba(250,250,250,0)");
    c.fillStyle = glow;
    c.fillRect(mx - 16, top - 16, 32, 32);
    c.fillStyle = "rgba(250,250,250,0.92)";
    c.fillRect(mx - 1, top - 1, 2, 2);
    const flap = reduced ? 0 : Math.sin(air.flap * 0.95 + mx) * 1.6;
    c.fillStyle = "#4a4a4a";
    c.beginPath();
    c.moveTo(mx, top + 2);
    c.lineTo(mx + air.side * 15, top + 4 + flap);
    c.lineTo(mx, top + 6);
    c.closePath();
    c.fill();
  }

  function makeSailer(): Sailer {
    const len = 112;
    const mast = 104;
    const width = len + 40;
    const height = mast + 16;
    const sprite = document.createElement("canvas");
    sprite.width = Math.round(width * dpr);
    sprite.height = Math.round(height * dpr);
    const wl = mast + 8;
    const c = sprite.getContext("2d");
    if (c) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawSkutsje(c, 14, wl, len, mast, true);
    }
    return { sprite, len, mast, width, height, wl, ox: 14 };
  }

  function drawSailer(c: CanvasRenderingContext2D, t: number, dt: number, settle: number) {
    if (!sail || drawn.ice > 0.98) return;
    const afloat = 1 - drawn.ice;
    if (!reduced) {
      sailer.x += Math.min(26, 2 + air.blow * 0.62) * afloat * dt;
      if (sailer.x > W + 30) sailer.x = -sail.width - 30;
    }
    const swell = Math.min(2.6, 0.5 + air.blow / 24) * afloat;
    const wl = LANE + (reduced ? 0 : Math.sin(t * 1.3) * 0.8 * swell);
    const x0 = sailer.x;
    for (let d = 0; d < sail.wl; d += 3) {
      const dy = wl + 3 + d;
      if (dy > H) break;
      const kd = d / sail.wl;
      const dx = reduced ? 0 : Math.sin(d * 0.3 - t * 1.8) * (0.6 + kd * 3.2);
      c.globalAlpha = 0.2 * (1 - kd * 0.6) * settle * afloat;
      c.drawImage(
        sail.sprite,
        0,
        Math.max(0, sail.wl - d - 3) * dpr,
        sail.width * dpr,
        3 * dpr,
        x0 + dx,
        dy,
        sail.width,
        3,
      );
    }
    c.globalAlpha = smooth(0.3, 0.9, settle) * afloat;
    c.save();
    c.translate(x0 + sail.width / 2, wl + 3);
    c.rotate(air.side * Math.min(0.1, air.blow / 420));
    c.translate(-x0 - sail.width / 2, -wl - 3);
    c.drawImage(
      sail.sprite,
      0,
      0,
      sail.width * dpr,
      (sail.wl + 3) * dpr,
      x0,
      wl - sail.wl,
      sail.width,
      sail.wl + 3,
    );
    drawTop(c, x0 + sail.ox + sail.len * 0.64, wl - sail.mast);
    c.restore();
    c.globalAlpha = 1;
    if (!reduced && afloat > 0.5 && t - sailer.wake > 0.45) {
      addRipple(x0 + sail.ox + 4, wl + 3, 3);
      sailer.wake = t;
    }
  }

  function moveBike(dt: number) {
    if (reduced) return;
    const speed = 30;
    const waiting = gap && bridge.a > 0.06 && bike.x + 20 > gap.x - 30 && bike.x < gap.x - 10;
    if (waiting) return;
    bike.x += speed * dt;
    bike.pedal += speed * dt * 0.16;
    if (bike.x > W + 30) bike.x = bikeSpawn();
  }

  function drawScene(c: CanvasRenderingContext2D, t: number, dt: number) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const backdrop = c.createLinearGradient(0, 0, 0, EDGE);
    backdrop.addColorStop(0, "#111010");
    backdrop.addColorStop(1, "#191818");
    c.fillStyle = backdrop;
    c.fillRect(0, 0, W, EDGE);
    const rise = reduced ? 0 : 1 - smooth(0, 1, revealP);
    lift = { far: rise * 46, back: rise * 26, front: rise * 8 };
    const open = (1 - ramp(0.1, 0.85, drawn.cloud) * 0.95) * (1 - drawn.fog);
    for (const star of stars) {
      const a = open * (reduced ? star.a : star.a * (0.7 + 0.3 * Math.sin(t * 1.1 + star.p)));
      c.fillStyle = `rgba(250,250,250,${a.toFixed(3)})`;
      c.fillRect(star.x, star.y + lift.far * 0.3, 1, 1);
    }
    if (!reduced && visible && !shooting && t > nextShoot && open > 0.6) {
      shooting = { x: W * 0.25 + Math.random() * W * 0.6, y: 30 + Math.random() * 40, t };
      nextShoot = t + 8 + Math.random() * 12;
    }
    if (shooting) {
      const age = (t - shooting.t) / 0.85;
      if (age >= 1) shooting = null;
      else {
        const ease = 1 - Math.pow(1 - age, 3);
        const hx = shooting.x - ease * 150;
        const hy = shooting.y + ease * 62;
        const trail = c.createLinearGradient(hx, hy, hx + 46, hy - 19);
        trail.addColorStop(0, `rgba(250,250,250,${(0.75 * (1 - age)).toFixed(3)})`);
        trail.addColorStop(1, "rgba(250,250,250,0)");
        c.strokeStyle = trail;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(hx, hy);
        c.lineTo(hx + 46, hy - 19);
        c.stroke();
      }
    }
    const moonY = moon.y + lift.far * 0.3;
    sky.moon(c, moon.x, moonY, phase, 1 - drawn.fog * 0.85);
    sky.clouds(c, reduced ? 0 : dt, drawn, air.drift, {
      x: moon.x,
      y: moonY,
      k: (0.15 + 0.85 * moonlight) * (1 - drawn.fog),
    });
    sky.storm(c, t, drawn.thunder, reduced);
    drawLake(c, t, dt);
    c.save();
    c.translate(0, lift.far);
    drawLandmarks(c);
    c.restore();
    drawBack(c);
    const murk = Math.min(0.8, drawn.fog * 0.62 + drawn.rain * 0.2 + drawn.snow * 0.18);
    if (murk > 0.01) {
      c.fillStyle = `rgba(58,58,61,${murk.toFixed(3)})`;
      c.fillRect(0, 0, W, EDGE);
    }
    const k = reduced ? 1 : Math.min(1, dt * 6);
    c.save();
    c.translate(0, lift.front);
    drawGemaal(c, t);
    drawFront(c, k);
    c.restore();
    const target = OPEN * (1 - smooth(0.4, 0.95, revealP));
    bridge.a = reduced ? target : bridge.a + (target - bridge.a) * Math.min(1, dt * 2.6);
    moveBike(dt);
    drawQuay(c, t);
    if (drawn.fog > 0.01) {
      c.fillStyle = `rgba(70,70,73,${(0.2 * drawn.fog).toFixed(3)})`;
      c.fillRect(0, 0, W, EDGE);
    }
  }

  function splash() {
    splashed = true;
    for (let i = 0; i < 7; i++) {
      addRipple(((i + Math.random() * 0.6) * W) / 7, EDGE + 4 + Math.random() * 30, 10);
    }
  }

  function drawMirror(c: CanvasRenderingContext2D, t: number, strength: number) {
    if (strength < 0.01) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const depth = H - EDGE;
    for (let y = EDGE; y < H; y += 2) {
      const d = y - EDGE;
      const sy = EDGE - d - 2;
      if (sy < 0) break;
      const kd = d / depth;
      c.globalAlpha = 0.72 * (1 - kd * 0.55) * strength;
      const dx = reduced ? 0 : Math.sin(d * 0.3 - t * 1.4) * (0.4 + kd * 2.2);
      c.drawImage(off, 0, sy * dpr, off.width, 2 * dpr, dx, y, W, 2);
    }
    c.globalAlpha = 1;
  }

  function drawRising(c: CanvasRenderingContext2D, t: number, k: number) {
    const band = 34;
    const cw = 24;
    const base = EDGE - k * (EDGE + band + 12);
    const glow = 0.3 * Math.sin(Math.PI * k);
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (let x = 0; x < W; x += cw) {
      const wave = reduced
        ? 0
        : Math.sin(x * 0.018 + t * 1.2) * 7 + Math.sin(x * 0.051 - t * 0.8) * 3;
      const front = base + wave;
      const solid = Math.max(0, Math.min(EDGE, front + band));
      if (solid < EDGE) {
        c.drawImage(
          off,
          x * dpr,
          solid * dpr,
          cw * dpr,
          (EDGE - solid) * dpr,
          x,
          solid,
          cw,
          EDGE - solid,
        );
      }
      for (let y = Math.max(0, Math.floor(front)); y < solid; y += 2) {
        const f = (y - front) / band;
        c.globalAlpha = f * f;
        const dx = reduced ? 0 : Math.sin(y * 0.35 + t * 5 + x * 0.01) * (1 - f) * 5;
        c.drawImage(off, x * dpr, y * dpr, cw * dpr, 2 * dpr, x + dx, y, cw, 2);
      }
      c.globalAlpha = 1;
      if (glow > 0.01 && front > 0 && front < EDGE) {
        c.fillStyle = `rgba(250,250,250,${glow.toFixed(3)})`;
        c.fillRect(x, front, cw, 1);
      }
    }
  }

  function drawWater(c: CanvasRenderingContext2D, t: number, settle: number) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = "#0d0c0c";
    c.fillRect(0, EDGE, W, H - EDGE);
    const rowH = 3;
    const cw = 56;
    const depth = H - EDGE;
    const chop = Math.min(2.4, 0.35 + air.blow / 22) * (1 - drawn.ice);
    for (let i = ripples.length - 1; i >= 0; i--) if (t - ripples[i].t > 2.4) ripples.splice(i, 1);
    for (let y = EDGE; y < H; y += rowH) {
      const d = y - EDGE;
      const sy = EDGE - d - rowH;
      if (sy < 0) break;
      const kd = d / depth;
      const a = 0.55 * Math.pow(1 - kd, 1.4) * settle;
      if (a < 0.01) continue;
      c.globalAlpha = a;
      const base = reduced
        ? 0
        : (Math.sin(d * 0.35 - t * 1.6) * (0.5 + kd * 3.2) +
            Math.sin(d * 0.08 + t * 0.7) * kd * 2) *
          chop;
      for (let x = 0; x < W; x += cw) {
        let dx = base;
        if (!reduced) {
          dx += Math.sin(x * 0.013 + d * 0.21 + t * 0.9) * kd * 1.6 * chop;
          const cx = x + cw / 2;
          for (const ripple of ripples) {
            const age = t - ripple.t;
            const dd = Math.hypot(cx - ripple.x, (y - ripple.y) * 2.4) - age * 120;
            if (Math.abs(dd) < 28) {
              dx +=
                Math.sin(dd * 0.26) *
                ripple.amp *
                Math.max(0, 1 - age / 2.4) *
                (1 - Math.abs(dd) / 28);
            }
          }
        }
        c.drawImage(off, x * dpr, sy * dpr, (cw + 2) * dpr, rowH * dpr, x + dx, y, cw + 2, rowH);
      }
    }
    c.globalAlpha = 1;
    if (drawn.ice > 0.01) {
      c.fillStyle = `rgba(186,202,216,${(0.1 * drawn.ice * settle).toFixed(3)})`;
      c.fillRect(0, EDGE, W, depth);
    }
  }

  function render(now: number) {
    if (!ctx || !oc) return;
    const t = now / 1000;
    const dt = last ? Math.min(0.1, t - last) : 0.016;
    last = t;
    reveal(true);
    breathe(t, dt);
    drawScene(oc, t, dt);
    const goal = smooth(0.05, 0.78, revealP);
    flipK += (goal - flipK) * (1 - Math.exp(-dt * 5));
    if (reduced || Math.abs(goal - flipK) < 0.001) flipK = goal;
    const k = flipK;
    const settle = smooth(0.35, 1, k);
    if (!splashed && k > 0.5) splash();
    if (k < 0.3) splashed = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (k < 1) {
      ctx.fillStyle = "#111010";
      ctx.fillRect(0, 0, canvas.width, EDGE * dpr);
    }
    drawWater(ctx, t, settle);
    if (k < 1) {
      drawMirror(ctx, t, 1 - settle);
      drawRising(ctx, t, k);
    } else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(off, 0, 0);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSailer(ctx, t, dt, settle);
    const step = reduced ? 0 : dt;
    const slant = drawn.across * (0.14 + air.blow / 85);
    sky.skate(ctx, t, step, drawn.ice * settle);
    sky.rain(ctx, t, step, drawn.rain, slant, settle, addRipple);
    sky.snow(ctx, t, step, drawn.snow, air.drift, settle);
    sky.mist(ctx, step, drawn.fog, air.drift, settle);
  }

  function breathe(t: number, dt: number) {
    easeConditions(drawn, target, reduced ? 1 : 1 - Math.exp(-dt * 1.4));
    const gusting = reduced
      ? 0
      : Math.max(0, Math.sin(t * 0.37) + Math.sin(t * 0.83 + 1.7) - 0.6) / 1.4;
    air.blow = drawn.wind + (drawn.gust - drawn.wind) * gusting;
    air.side = drawn.across >= 0 ? 1 : -1;
    air.drift = air.side * Math.max(0.3, Math.abs(drawn.across)) * (3 + air.blow * 0.55);
    if (reduced) return;
    air.spin += dt * (air.blow > 95 ? 0 : Math.min(2.2, 0.04 + air.blow / 15));
    air.flap += dt * Math.min(14, 1 + air.blow * 0.25);
  }

  function loop(now: number) {
    const scrolling = now - scrolledAt < SCROLL_SETTLE_MS;
    const gap = scrolling && cost < SMOOTH_COST_MS ? 0 : FRAME_MS;
    if (now - paintedAt >= gap - 2) {
      paintedAt = now;
      const began = performance.now();
      render(now);
      cost += (performance.now() - began - cost) * 0.1;
    }
    const live = revealP >= LIVE_FROM || now < awakeUntil;
    raf = visible && live && !reduced && !document.hidden ? requestAnimationFrame(loop) : 0;
  }

  function wake(duration: number) {
    awakeUntil = Math.max(awakeUntil, performance.now() + duration);
    if (raf || !visible || reduced || document.hidden) return;
    last = 0;
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (reduced) {
      render(performance.now());
      return;
    }
    if (raf) return;
    last = 0;
    reveal();
    flipK = smooth(0.05, 0.78, revealP);
    bridge.a = OPEN * (1 - smooth(0.4, 0.95, revealP));
    splashed = flipK > 0.5;
    if (nextShoot === Number.POSITIVE_INFINITY) nextShoot = performance.now() / 1000 + 3;
    wake(SCROLL_SETTLE_MS);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function size() {
    const width = foot.clientWidth;
    const height = foot.clientHeight;
    if (!width || !height) return;
    S = height / H;
    dpr = Math.min(1.5, devicePixelRatio || 1) * S;
    const rebuilt = width !== cssW;
    cssW = width;
    W = width / S;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    off.width = Math.round(W * dpr);
    off.height = Math.round(EDGE * dpr);
    sky.resize({ w: W, h: H, edge: EDGE });
    if (rebuilt) build();
    else {
      sail = makeSailer();
      if (flag) flag.tex = makeFlag();
    }
    reveal();
    if (visible || reduced) render(performance.now());
  }

  function flicker() {
    if (!visible) return;
    const chance = litChance();
    const pool = houses.flatMap((house) => house.wins).filter((win) => !win.mine);
    const win = pool[Math.floor(Math.random() * pool.length)];
    if (win) win.on = win.on ? Math.random() > 1 - chance * 1.4 : Math.random() < chance * 1.6;
    if (reduced) render(performance.now());
  }

  function addRipple(x: number, y: number, amp: number) {
    if (reduced || y < EDGE || drawn.ice > 0.5) return;
    ripples.push({ x, y, t: performance.now() / 1000, amp });
    if (ripples.length > 28) ripples.shift();
  }

  function onPointerMove(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / S;
    const y = (event.clientY - rect.top) / S;
    const now = performance.now();
    if (
      y > EDGE &&
      now - lastRipple.t > 90 &&
      Math.hypot(x - lastRipple.x, y - lastRipple.y) > 14
    ) {
      addRipple(x, y, 5);
      wake(RIPPLE_MS);
      lastRipple = { x, y, t: now };
    }
  }

  function reveal(inFrame = false) {
    const top = space.getBoundingClientRect().top;
    revealP = clamp((innerHeight - top) / (H * S));
    inner.style.transform = reduced ? "" : `translateY(${((1 - revealP) * -36).toFixed(1)}px)`;
    if (revealP > 0.97 && !homeLit && myWin) {
      homeLit = true;
      myWin.on = true;
    }
    if (reduced && visible && !inFrame) render(performance.now());
  }

  function tick() {
    readClock();
    clock.textContent = clockNow.hm;
  }

  function showWeather() {
    const shown = preview < 0 ? null : previews[preview];
    if (shown) target = shown.conditions;
    else if (live) target = toConditions(live);
    if (shown) readout.textContent = `Preview · ${shown.label}`;
    else if (live) readout.textContent = describeWeather(live);
    readout.hidden = !live;
    if (reduced && visible) render(performance.now());
    else wake(WEATHER_SETTLE_MS);
  }

  function onReadoutClick() {
    preview = preview + 1 < previews.length ? preview + 1 : -1;
    showWeather();
  }

  function loadWeather() {
    fetch("/api/weather", { signal: request.signal })
      .then((response): Promise<LemmerWeather | null> | null =>
        response.ok ? response.json() : null,
      )
      .then((weather) => {
        if (!weather) return;
        live = weather;
        showWeather();
      })
      .catch(() => undefined);
  }

  function onScroll() {
    scrolledAt = performance.now();
    wake(SCROLL_SETTLE_MS);
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      if (!raf) reveal();
    });
  }

  function onVisibility() {
    if (document.hidden) stop();
    else if (visible) start();
  }

  function onReduceChange(event: MediaQueryListEvent) {
    reduced = event.matches;
    stop();
    reveal();
    if (visible) start();
  }

  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    clearInterval(flickerTimer);
    clearInterval(clockTimer);
    removeEventListener("scroll", onScroll);
    if (visible) {
      tick();
      flickerTimer = window.setInterval(flicker, 2400);
      clockTimer = window.setInterval(tick, 1000);
      addEventListener("scroll", onScroll, { passive: true });
      start();
    } else {
      stop();
      if (preview < 0) return;
      preview = -1;
      showWeather();
    }
  });
  const resize = new ResizeObserver(size);

  tick();
  onScreen.observe(space);
  resize.observe(foot);
  canvas.addEventListener("pointermove", onPointerMove);
  readout.addEventListener("click", onReadoutClick);
  document.addEventListener("visibilitychange", onVisibility);
  reduceQuery.addEventListener("change", onReduceChange);
  reveal();
  loadWeather();

  return () => {
    stop();
    clearInterval(flickerTimer);
    clearInterval(clockTimer);
    onScreen.disconnect();
    resize.disconnect();
    request.abort();
    canvas.removeEventListener("pointermove", onPointerMove);
    readout.removeEventListener("click", onReadoutClick);
    document.removeEventListener("visibilitychange", onVisibility);
    reduceQuery.removeEventListener("change", onReduceChange);
    removeEventListener("scroll", onScroll);
  };
}
