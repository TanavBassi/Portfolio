/** Runs `start` once, when `el` is about to be seen. Returns a cleanup that also runs what `start` returned. */
export function whenNear(el: Element, start: () => (() => void) | void) {
  let undo: (() => void) | void;
  const watch = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    watch.disconnect();
    undo = start();
  }, { rootMargin: "40% 0px" });
  watch.observe(el);
  return () => { watch.disconnect(); undo?.(); };
}
