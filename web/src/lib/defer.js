/* Run set-up work once the browser is idle (after the first paint), instead of during start-up.
   Used for things below the fold, so the first screen appears as soon as possible on slow phones.
   `init` may return a cleanup function. Returns a cleanup for useEffect. */
export function deferInit(init, timeout = 1500) {
  let dead = false;
  let cleanup = null;
  const run = () => {
    if (!dead) cleanup = init() || null;
  };
  const idle = typeof requestIdleCallback === 'function';
  const h = idle ? requestIdleCallback(run, { timeout }) : setTimeout(run, 250);
  return () => {
    dead = true;
    if (idle) cancelIdleCallback(h);
    else clearTimeout(h);
    cleanup?.();
  };
}
