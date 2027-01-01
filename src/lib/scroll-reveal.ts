"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
function ensureScrollTrigger() {
  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
}

/**
 * Fades + slides an element in as it scrolls into view via GSAP
 * ScrollTrigger. Entirely inert under prefers-reduced-motion — the
 * element just renders in its final state immediately (global.css also
 * forces `.reveal { opacity: 1 }` under that media query as a belt-and-
 * braces fallback for anyone who mounts this before JS runs).
 */
export function useScrollReveal<T extends HTMLElement>(options?: { x?: number; y?: number; delay?: number }) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      return;
    }

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, x: options?.x ?? 0, y: options?.y ?? 24 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.7,
          delay: options?.delay ?? 0,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        }
      );
    });

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return ref;
}

/**
 * Rises an element in from below into place as it scrolls into view,
 * staggered by `index` — for cards that should stack up on top of one
 * another (e.g. the sticky Professional Projects stack). Same
 * reduced-motion handling as useScrollReveal.
 */
export function useStackReveal<T extends HTMLElement>(index: number) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.opacity = "1";
      return;
    }

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 120, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.6,
          delay: index * 0.05,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 92%" },
        }
      );
    });

    return () => ctx.revert();
  }, [index]);

  return ref;
}
