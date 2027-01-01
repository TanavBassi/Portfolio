"use client";

import { useEffect } from "react";
import gsap from "gsap";

const MAGNETS = ".btn, .theme, .bar .link, .brand, .burger, .to-top, .mail, .social, .extra h3 a, .certs a";

/**
 * Mouse effects for the whole page, from one set of listeners:
 * buttons and links pull toward the cursor, [data-tilt] cards lean with it, and
 * .shift cards glow in the accent colour where it points (--gx and --gy in the CSS).
 */
export default function Interactions() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let magnet: HTMLElement | null = null;
    let tilted: HTMLElement | null = null;

    const release = () => {
      if (magnet) gsap.to(magnet, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: true });
      magnet = null;
    };
    const level = () => {
      if (tilted) gsap.to(tilted, { "--rx": "0deg", "--ry": "0deg", duration: 0.7, ease: "power3.out", overwrite: true });
      tilted = null;
    };

    const move = (e: PointerEvent) => {
      const at = e.target as Element;

      const nextMagnet = at.closest<HTMLElement>(MAGNETS);
      if (nextMagnet !== magnet) { release(); magnet = nextMagnet; }
      if (magnet) {
        // Measured without the pull itself, so the button doesn't chase its own movement
        const r = magnet.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2 - Number(gsap.getProperty(magnet, "x")));
        const dy = e.clientY - (r.top + r.height / 2 - Number(gsap.getProperty(magnet, "y")));
        const reach = 14;
        gsap.to(magnet, { x: gsap.utils.clamp(-reach, reach, dx * 0.3), y: gsap.utils.clamp(-reach, reach, dy * 0.4), duration: 0.35, ease: "power3.out", overwrite: true });
      }

      const glow = at.closest<HTMLElement>(".shift");
      if (glow) {
        const r = glow.getBoundingClientRect();
        glow.style.setProperty("--gx", `${e.clientX - r.left}px`);
        glow.style.setProperty("--gy", `${e.clientY - r.top}px`);
      }

      const nextTilt = at.closest<HTMLElement>("[data-tilt]");
      if (nextTilt !== tilted) { level(); tilted = nextTilt; }
      if (tilted) {
        const r = tilted.getBoundingClientRect();
        const max = Number(tilted.dataset.tilt) || 8;
        gsap.to(tilted, {
          "--ry": `${((e.clientX - r.left) / r.width - 0.5) * 2 * max}deg`,
          "--rx": `${(0.5 - (e.clientY - r.top) / r.height) * 2 * max}deg`,
          duration: 0.4, ease: "power2.out", overwrite: true,
        });
      }
    };
    const leave = () => { release(); level(); };

    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      leave();
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
