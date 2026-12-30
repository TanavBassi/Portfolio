"use client";

import { useEffect, useRef } from "react";

export type HeroPull = CustomEvent<{ x: number; y: number }>;

/**
 * Tracks the cursor over the opening screen and eases toward it. The result, -1 to 1
 * on each axis, is written to --mx and --my for the CSS layers and sent as a
 * "heropull" event for the portrait.
 */
export default function MagneticHero({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const allowed = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let x = 0, y = 0, toX = 0, toY = 0, frame = 0;

    const tick = () => {
      x += (toX - x) * 0.09;
      y += (toY - y) * 0.09;
      const settled = Math.abs(toX - x) + Math.abs(toY - y) < 0.002;
      if (settled) { x = toX; y = toY; }
      el.style.setProperty("--mx", x.toFixed(4));
      el.style.setProperty("--my", y.toFixed(4));
      el.dispatchEvent(new CustomEvent("heropull", { detail: { x, y } }));
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const pull = (nx: number, ny: number) => {
      toX = nx; toY = ny;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      if (!allowed.matches) return;
      const r = el.getBoundingClientRect();
      pull(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const release = () => pull(0, 0);

    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", release);
    allowed.addEventListener("change", release);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", release);
      allowed.removeEventListener("change", release);
    };
  }, []);

  return <header ref={ref} className="hero" id="top">{children}</header>;
}
