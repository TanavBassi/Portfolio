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

/** Proficiency bar that fills from 0 to its target width as it scrolls into view. */
export default function SkillBar({ proficiency }: { proficiency: number }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const target = `${Math.min(100, Math.max(0, proficiency))}%`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.width = target;
      return;
    }

    ensureScrollTrigger();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { width: "0%" },
        {
          width: target,
          duration: 1.2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
        }
      );
    });

    return () => ctx.revert();
  }, [target]);

  return (
    <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
      <div ref={ref} className="h-full rounded-full bg-accent-teal" style={{ width: 0 }} />
    </div>
  );
}
