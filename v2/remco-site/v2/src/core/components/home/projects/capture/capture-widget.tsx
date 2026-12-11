"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";
import { captureModes, slowdown, type CaptureMode } from "./capture-data";
import { CaptureFrame } from "./capture-frame";

const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
const easeInOut = "cubic-bezier(0.65, 0, 0.35, 1)";
const easeDrag = "cubic-bezier(0.5, 0, 0.1, 1)";
const DRAG_MS = 920;
const VISIBLE_RATIO = 0.4;

type Controller = {
  select: (index: number) => void;
};

type Point = {
  x: number;
  y: number;
};

type Box = readonly [left: number, top: number, right: number, bottom: number];

function pick(root: ParentNode, selector: string) {
  const node = root.querySelector<HTMLElement>(selector);
  if (!node) throw new Error(`Capture widget is missing ${selector}`);
  return node;
}

function nextFrame(callback: () => void) {
  requestAnimationFrame(() => requestAnimationFrame(callback));
}

function bezier(x1: number, y1: number, x2: number, y2: number) {
  function axis(t: number, a: number, b: number) {
    return 3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
  }
  return (x: number) => {
    let low = 0;
    let high = 1;
    let t = x;
    for (let step = 0; step < 24; step++) {
      const value = axis(t, x1, x2);
      if (Math.abs(value - x) < 0.0005) break;
      if (value < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return axis(t, y1, y2);
  };
}

const dragEase = bezier(0.5, 0, 0.1, 1);

function rectIn(frame: Element, node: Element): Box {
  const outer = frame.getBoundingClientRect();
  const inner = node.getBoundingClientRect();
  return [
    ((inner.left - outer.left) / outer.width) * 100,
    ((inner.top - outer.top) / outer.height) * 100,
    ((inner.right - outer.left) / outer.width) * 100,
    ((inner.bottom - outer.top) / outer.height) * 100,
  ];
}

function hole([x0, y0, x1, y1]: Box) {
  return `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${x0}% ${y0}%, ${x1}% ${y0}%, ${x1}% ${y1}%, ${x0}% ${y1}%, ${x0}% ${y0}%)`;
}

export function CaptureWidget() {
  const rootRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<Controller | null>(null);
  const indexRef = useRef(0);
  const [current, setCurrent] = useState(0);
  const still = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stage = pick(root, ".kk-stage");
    const monA = pick(root, ".kk-mon-a");
    const monB = pick(root, ".kk-mon-b");
    const dimA = pick(monA, ".kk-dim");
    const dimB = pick(monB, ".kk-dim");
    const hotWeb = pick(root, '[data-hot="web"]');
    const hotTerm = pick(root, '[data-hot="term"]');
    const sel = pick(root, ".kk-sel");
    const selClip = pick(root, ".kk-sel-clip");
    const selRight = pick(root, ".kk-sel-r");
    const selBottom = pick(root, ".kk-sel-b");
    const selTag = pick(root, ".kk-sel-tag");
    const selSize = pick(selTag, "b");
    const selFlash = pick(root, ".kk-sel-flash");
    const tray = pick(root, ".kk-tray");
    const trayRing = pick(tray, "span");
    const ptr = pick(root, ".kk-ptr");
    const ptrIn = pick(root, ".kk-ptr-in");
    const press = pick(root, ".kk-press");
    const toast = pick(root, ".kk-toast");
    const stitch = pick(root, ".kk-stitch");
    const stitchFill = pick(root, ".kk-stitch-bar i");
    const ghost = pick(root, ".kk-ghost");
    const slot = pick(root, ".kk-slot");
    const msWrap = pick(root, "[data-ms-wrap]");
    const msNode = pick(root, "[data-ms]");
    const run = pick(root, "[data-run]");
    const idxNode = pick(root, "[data-idx]");
    const stepNode = pick(root, "[data-step]");
    const stepMs = pick(root, "[data-step-ms]");
    let token = 0;
    let visible = false;
    let hovered = false;
    let tickFrame = 0;
    let sizeFrame = 0;
    let pointer: Point = { x: 0, y: 0 };

    function wait(ms: number, id: number) {
      return new Promise<boolean>((resolve) => setTimeout(() => resolve(id === token), ms));
    }

    function segments() {
      return [...run.children] as HTMLElement[];
    }

    function point(frame: Element, px: number, py: number): Point {
      const outer = stage.getBoundingClientRect();
      const inner = frame.getBoundingClientRect();
      return {
        x: inner.left - outer.left + (inner.width * px) / 100,
        y: inner.top - outer.top + (inner.height * py) / 100,
      };
    }

    function place(target: Point) {
      pointer = target;
      ptr.style.transform = `translate(${target.x}px, ${target.y}px)`;
    }

    function movePtr(target: Point, duration: number, id: number) {
      ptr.animate(
        [
          { transform: `translate(${pointer.x}px, ${pointer.y}px)` },
          { transform: `translate(${target.x}px, ${target.y}px)` },
        ],
        { duration, easing: easeDrag },
      );
      place(target);
      return wait(duration, id);
    }

    function clickPtr() {
      ptrIn.animate(
        [{ transform: "scale(1)" }, { transform: "scale(0.78)" }, { transform: "scale(1)" }],
        { duration: 160, easing: "ease-out" },
      );
    }

    function flash(node: Element, strength: number) {
      node.animate([{ opacity: strength }, { opacity: 0 }], { duration: 420, easing: easeOut });
    }

    function sweep(monitor: Element, duration: number) {
      pick(monitor, ".kk-sweep").animate(
        [
          { transform: "translateY(-100%)", opacity: 1 },
          { transform: "translateY(0)", opacity: 1, offset: 0.9 },
          { transform: "translateY(0)", opacity: 0 },
        ],
        { duration, easing: "linear" },
      );
    }

    function land() {
      msWrap.animate([{ color: "rgb(255 140 60)" }, { color: getComputedStyle(msWrap).color }], {
        duration: 700,
        easing: easeOut,
      });
    }

    function fly(node: HTMLElement, target: Element) {
      node.style.transformOrigin = "0 0";
      const from = node.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      node.animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          { opacity: 1, offset: 0.7 },
          {
            transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`,
            opacity: 0,
          },
        ],
        { duration: 420, easing: easeInOut, fill: "forwards" },
      );
    }

    function dim(duration: number | null) {
      for (const layer of [dimA, dimB])
        layer.style.transitionDuration = duration ? `${duration}ms` : "";
      monA.toggleAttribute("data-dim", duration !== null);
      monB.toggleAttribute("data-dim", duration !== null);
    }

    function reset() {
      cancelAnimationFrame(tickFrame);
      cancelAnimationFrame(sizeFrame);
      stage.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
      msWrap.getAnimations().forEach((animation) => animation.cancel());
      stage.removeAttribute("data-frozen");
      stage.removeAttribute("data-selecting");
      dim(null);
      for (const node of [hotWeb, hotTerm, ptr, press, toast, stitch, slot, tray])
        node.removeAttribute("data-on");
      press.removeAttribute("data-down");
      stitch.removeAttribute("data-joined");
      sel.removeAttribute("data-done");
      dimA.style.clipPath = "";
      stitch.style.transformOrigin = "";
      stitchFill.style.transform = "";
      ghost.removeAttribute("style");
      segments().forEach((segment) => {
        segment.removeAttribute("data-on");
        segment.removeAttribute("data-done");
      });
      msNode.textContent = "0";
      idxNode.textContent = "";
      stepNode.textContent = " ";
      stepMs.textContent = "";
    }

    function showStep(mode: CaptureMode, step: number) {
      idxNode.textContent = `${step + 1}/${mode.steps.length}`;
      stepNode.textContent = mode.steps[step][0];
      stepMs.textContent = `${mode.steps[step][1]} ms`;
    }

    function choose(index: number) {
      indexRef.current = index;
      setCurrent(index);
    }

    function showStatic(index: number) {
      token++;
      choose(index);
      reset();
      const mode = captureModes[index];
      nextFrame(() => {
        segments().forEach((segment) => {
          segment.setAttribute("data-on", "");
          segment.setAttribute("data-done", "");
        });
        msNode.textContent = String(mode.total);
        showStep(mode, mode.steps.length - 1);
        if (mode.name === "Region") {
          dim(0);
          dimA.style.clipPath = hole(rectIn(dimA, sel));
          selSize.textContent = mode.result;
          stage.setAttribute("data-selecting", "");
          stage.setAttribute("data-frozen", "");
          sel.setAttribute("data-done", "");
        }
        if (mode.name === "Window") {
          dim(0);
          dimA.style.clipPath = hole(rectIn(dimA, hotTerm));
          stage.setAttribute("data-frozen", "");
          hotTerm.setAttribute("data-on", "");
        }
        if (mode.name === "Screen") {
          stitch.setAttribute("data-on", "");
          stitch.setAttribute("data-joined", "");
          stitchFill.style.transform = "none";
        }
        slot.setAttribute("data-on", "");
        toast.setAttribute("data-on", "");
      });
    }

    async function deliver(source: Element, id: number) {
      toast.setAttribute("data-on", "");
      const outer = stage.getBoundingClientRect();
      const inner = source.getBoundingClientRect();
      ghost.style.left = `${inner.left - outer.left}px`;
      ghost.style.top = `${inner.top - outer.top}px`;
      ghost.style.width = `${inner.width}px`;
      ghost.style.height = `${inner.height}px`;
      if (!(await wait(180, id))) return false;
      stage.removeAttribute("data-selecting");
      stage.removeAttribute("data-frozen");
      hotTerm.removeAttribute("data-on");
      ptr.removeAttribute("data-on");
      dim(null);
      fly(ghost, slot);
      if (!(await wait(400, id))) return false;
      slot.setAttribute("data-on", "");
      return true;
    }

    async function regionFlow(id: number) {
      const box = rectIn(dimA, sel);
      const from = point(dimA, box[0], box[1]);
      const to = point(dimA, box[2], box[3]);
      const timing = { duration: DRAG_MS, easing: easeDrag };
      selSize.textContent = "0 × 0";
      place(point(dimA, 44, 48));
      ptr.setAttribute("data-on", "");
      if (!(await wait(160, id))) return false;
      if (!(await movePtr(from, 300, id))) return false;
      if (!(await wait(90, id))) return false;
      clickPtr();
      stage.setAttribute("data-selecting", "");
      dimA.style.clipPath = hole(box);
      dimA.animate(
        [{ clipPath: hole([box[0], box[1], box[0], box[1]]) }, { clipPath: hole(box) }],
        timing,
      );
      selClip.animate(
        [{ clipPath: "inset(0 100% 100% 0)" }, { clipPath: "inset(0 0 0 0)" }],
        timing,
      );
      selRight.animate(
        [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }],
        timing,
      );
      selBottom.animate(
        [{ transform: "translateY(-100%)" }, { transform: "translateY(0)" }],
        timing,
      );
      selTag.animate(
        [{ transform: "translate(-100%, -100%)" }, { transform: "translate(0, 0)" }],
        timing,
      );
      const began = performance.now();
      function grow(now: number) {
        if (id !== token) return;
        const progress = Math.min(1, (now - began) / DRAG_MS);
        const eased = dragEase(progress);
        selSize.textContent = `${Math.round(1240 * eased)} × ${Math.round(760 * eased)}`;
        if (progress < 1) sizeFrame = requestAnimationFrame(grow);
      }
      sizeFrame = requestAnimationFrame(grow);
      if (!(await movePtr(to, DRAG_MS, id))) return false;
      selSize.textContent = "1240 × 760";
      sel.setAttribute("data-done", "");
      if (!(await wait(320, id))) return false;
      clickPtr();
      flash(selFlash, 0.9);
      return deliver(sel, id);
    }

    async function windowFlow(id: number) {
      hotWeb.setAttribute("data-on", "");
      if (!(await wait(520, id))) return false;
      const travel = movePtr(point(dimA, 70, 66), 440, id);
      if (!(await wait(230, id))) return false;
      hotWeb.removeAttribute("data-on");
      hotTerm.setAttribute("data-on", "");
      const next = rectIn(dimA, hotTerm);
      dimA.animate([{ clipPath: hole(rectIn(dimA, hotWeb)) }, { clipPath: hole(next) }], {
        duration: 200,
        easing: easeOut,
      });
      dimA.style.clipPath = hole(next);
      if (!(await travel)) return false;
      if (!(await wait(420, id))) return false;
      clickPtr();
      flash(pick(hotTerm, ".kk-hot-flash"), 0.85);
      return deliver(hotTerm, id);
    }

    async function screenFlow(
      mode: CaptureMode,
      marks: readonly number[],
      at: (ms: number) => Promise<boolean>,
      id: number,
    ) {
      stitch.style.setProperty("--t", `${mode.steps[2][1] * slowdown}ms`);
      stitch.setAttribute("data-on", "");
      stitch.setAttribute("data-joined", "");
      if (!(await at(marks[2]))) return false;
      stitchFill.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: mode.steps[3][1] * slowdown,
        easing: "linear",
      });
      stitchFill.style.transform = "none";
      if (!(await at(mode.total))) return false;
      land();
      toast.setAttribute("data-on", "");
      if (!(await wait(420, id))) return false;
      fly(stitch, slot);
      if (!(await wait(400, id))) return false;
      slot.setAttribute("data-on", "");
      return true;
    }

    async function idle(id: number) {
      while (id === token && (hovered || root?.querySelector(":focus-visible"))) {
        if (!(await wait(250, id))) return false;
      }
      return id === token;
    }

    async function play(index: number) {
      const id = ++token;
      choose(index);
      reset();
      const mode = captureModes[index];
      if (!(await wait(60, id))) return;
      press.setAttribute("data-on", "");
      if (mode.command) {
        press
          .querySelector("span")
          ?.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], {
            duration: 420,
            easing: `steps(${mode.command.length}, end)`,
          });
        place(point(dimA, 26, 34));
        ptr.setAttribute("data-on", "");
      }
      if (!(await wait(mode.command ? 640 : 340, id))) return;
      press.setAttribute("data-down", "");
      tray.setAttribute("data-on", "");
      trayRing.animate(
        [
          { transform: "scale(1)", opacity: 0.7 },
          { transform: "scale(3.4)", opacity: 0 },
        ],
        { duration: 500, easing: easeOut },
      );
      setTimeout(() => {
        if (id === token) press.removeAttribute("data-down");
      }, 150);

      const start = performance.now();
      const bars = segments();
      let elapsed = 0;
      const marks = mode.steps.map(([, length]) => (elapsed += length));
      let shown = -1;
      function at(ms: number) {
        return wait(Math.max(0, start + ms * slowdown - performance.now()), id);
      }
      function tick(now: number) {
        if (id !== token) return;
        const ms = Math.min(mode.total, (now - start) / slowdown);
        msNode.textContent = String(Math.round(ms));
        const found = marks.findIndex((mark) => ms < mark);
        const step = found === -1 ? mode.steps.length - 1 : found;
        if (step !== shown) {
          shown = step;
          bars.forEach((bar, barIndex) => {
            if (barIndex <= step) bar.setAttribute("data-on", "");
            if (barIndex < step) bar.setAttribute("data-done", "");
          });
          showStep(mode, step);
        }
        if (ms < mode.total) tickFrame = requestAnimationFrame(tick);
        else bars.forEach((bar) => bar.setAttribute("data-done", ""));
      }
      tickFrame = requestAnimationFrame(tick);

      if (!(await at(marks[0]))) return;
      sweep(monA, mode.steps[1][1] * slowdown);
      if (mode.name === "Screen") sweep(monB, mode.steps[1][1] * slowdown);
      if (!(await at(marks[1]))) return;
      press.removeAttribute("data-on");
      flash(pick(monA, ".kk-flash"), 0.6);
      if (mode.name === "Screen") {
        flash(pick(monB, ".kk-flash"), 0.6);
        if (!(await screenFlow(mode, marks, at, id))) return;
      } else {
        if (mode.name === "Window") dimA.style.clipPath = hole(rectIn(dimA, hotWeb));
        dim(mode.steps[2][1] * slowdown);
        if (!(await at(mode.total))) return;
        stage.setAttribute("data-frozen", "");
        land();
        const done = mode.name === "Region" ? await regionFlow(id) : await windowFlow(id);
        if (!done) return;
      }
      tray.removeAttribute("data-on");
      if (!(await wait(1500, id))) return;
      toast.removeAttribute("data-on");
      if (!(await wait(500, id))) return;
      if (!(await idle(id))) return;
      if (visible) play((index + 1) % captureModes.length);
    }

    function show(index: number) {
      if (still) showStatic(index);
      else play(index);
    }

    function enter(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      hovered = true;
      root?.setAttribute("data-paused", "");
    }

    function leave() {
      hovered = false;
      root?.removeAttribute("data-paused");
    }

    controllerRef.current = { select: show };
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);

    const observer = new IntersectionObserver(
      ([entry]) => {
        const was = visible;
        visible = entry.isIntersecting;
        if (visible && !was) show(indexRef.current);
        if (!visible && was) {
          token++;
          reset();
        }
      },
      { threshold: VISIBLE_RATIO },
    );
    observer.observe(root);

    return () => {
      observer.disconnect();
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      token++;
      cancelAnimationFrame(tickFrame);
      cancelAnimationFrame(sizeFrame);
      controllerRef.current = null;
    };
  }, [still]);

  function select(index: number) {
    controllerRef.current?.select(index);
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: captureModes.length - 1,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = (moves[event.key] + captureModes.length) % captureModes.length;
    event.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>(".kk-mode")
      [next]?.focus();
    select(next);
  }

  return (
    <CaptureFrame
      current={current}
      onSelect={select}
      onTabKeyDown={handleTabKeyDown}
      rootRef={rootRef}
    />
  );
}
