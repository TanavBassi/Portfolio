"use client";

import { useEffect, useRef } from "react";

type Hints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };

/** Devices that should get the still picture instead: no WebGL, little power, or a wish for less. */
function shouldStayStill() {
  const nav = navigator as Hints;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return true;
  if ((nav.deviceMemory ?? 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 2) return true;
  const test = document.createElement("canvas").getContext("webgl2");
  test?.getExtension("WEBGL_lose_context")?.loseContext();
  return !test;
}

/**
 * The 3D layer behind the page. Three.js is a separate download that starts only after the
 * page is up, and the still picture (.poster) stays until the first frame is ready.
 */
export default function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    if (!canvas) return;

    let stop: (() => void) | undefined;
    let gone = false;
    const live = (on: boolean) => { if (on) root.dataset.stage = "live"; else delete root.dataset.stage; };
    const start = async () => {
      if (gone || shouldStayStill()) return;
      const { createScene } = await import("./scene");
      if (gone) return;
      const find = (name: string) => document.querySelector<HTMLElement>(`[data-stage="${name}"]`);
      try {
        const small = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
        stop = await createScene(canvas, { hero: find("hero"), about: find("about"), contact: find("contact") }, small ? "low" : "high", () => live(false));
        if (gone) { stop(); return; }
        live(true);
      } catch (err) {
        console.warn("The 3D scene couldn't start, so the still picture stays.", err);
      }
    };
    // Starts by itself as soon as the loading screen is gone
    const watch = new MutationObserver(() => go());
    const go = () => {
      if (root.classList.contains("ld")) return;
      watch.disconnect();
      void start();
    };
    watch.observe(root, { attributeFilter: ["class"] });
    go();

    return () => {
      gone = true;
      watch.disconnect();
      stop?.();
      live(false);
    };
  }, []);

  return <canvas className="stage" ref={ref} aria-hidden="true" />;
}
