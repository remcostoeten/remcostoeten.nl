const settleMs = 150;

const tiles = new Set<HTMLElement>();
const visible = new Set<Element>();
let observer: IntersectionObserver | null = null;
let paused: Animation[] = [];
let scrolling = false;
let settleTimer = 0;
let syncFrame = 0;

function syncNext() {
  syncFrame = 0;
  if (scrolling) return;
  for (const tile of tiles) {
    const shown = visible.has(tile);
    if (shown === "loop" in tile.dataset) continue;
    if (shown) tile.dataset.loop = "float";
    else delete tile.dataset.loop;
    syncFrame = requestAnimationFrame(syncNext);
    return;
  }
}

function requestSync() {
  if (!scrolling) syncFrame ||= requestAnimationFrame(syncNext);
}

function onSettle() {
  scrolling = false;
  for (const animation of paused) if (animation.playState === "paused") animation.play();
  paused = [];
  requestSync();
}

function onScroll() {
  clearTimeout(settleTimer);
  settleTimer = window.setTimeout(onSettle, settleMs);
  if (scrolling) return;
  scrolling = true;
  paused = [...tiles]
    .filter((tile) => "loop" in tile.dataset)
    .flatMap((tile) => tile.getAnimations({ subtree: true }))
    .filter((animation) => animation.playState === "running");
  for (const animation of paused) animation.pause();
}

function onIntersect(entries: IntersectionObserverEntry[]) {
  for (const { target, isIntersecting } of entries) {
    if (isIntersecting) visible.add(target);
    else visible.delete(target);
  }
  requestSync();
}

/**
 * @name playWhileVisible
 * @description Loops a tile's illustration while it is on screen. All loops hold still during a scroll and tiles start one per frame after it, because running them while scrolling drops frames.
 * @example
 * useEffect(() => playWhileVisible(ref.current), []);
 */
export function playWhileVisible(tile: HTMLElement | null) {
  if (!tile) return;
  if (tiles.size === 0) addEventListener("scroll", onScroll, { passive: true });
  observer ??= new IntersectionObserver(onIntersect);
  tiles.add(tile);
  observer.observe(tile);

  return () => {
    tiles.delete(tile);
    visible.delete(tile);
    observer?.unobserve(tile);
    delete tile.dataset.loop;
    if (tiles.size > 0) return;
    removeEventListener("scroll", onScroll);
    clearTimeout(settleTimer);
    cancelAnimationFrame(syncFrame);
    syncFrame = 0;
    scrolling = false;
    paused = [];
  };
}
