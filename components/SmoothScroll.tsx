"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Eased scrolling. Lower lerp means softer and slower to settle. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const lenis = new Lenis({ lerp: 0.065, wheelMultiplier: 0.85, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hold still while the loading screen is up
    const sync = () => (root.classList.contains("ld") ? lenis.stop() : lenis.start());
    const watch = new MutationObserver(sync);
    watch.observe(root, { attributeFilter: ["class"] });
    sync();

    return () => {
      watch.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return null;
}
