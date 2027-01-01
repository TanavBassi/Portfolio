"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Takes the steps out of a mouse wheel and nothing more: the page moves as far, and stops as soon, as any other. */
export default function SmoothScroll() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const lenis = new Lenis({ lerp: 0.14, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hold still while the loading screen or the phone menu is open
    const sync = () => (root.classList.contains("ld") || root.classList.contains("menu-open") ? lenis.stop() : lenis.start());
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
