"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const STEP = 110; // pixels of mouse travel between two pictures

/** Leaves a trail of pictures behind the cursor while it moves over the section this sits in. */
export default function ImageTrail({ images }: { images: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    const section = layer?.closest("section");
    if (!layer || !section || !images.length) return;
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;

    const pictures = [...layer.querySelectorAll("img")];
    let next = 0;
    let last: { x: number; y: number } | null = null;

    const move = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!last) { last = { x, y }; return; }
      const dx = x - last.x;
      if (Math.hypot(dx, y - last.y) < STEP) return;
      last = { x, y };

      const img = pictures[next++ % pictures.length];
      if (!img.complete || !img.naturalWidth) return;
      const lean = gsap.utils.clamp(-10, 10, dx / 12);
      gsap.killTweensOf(img);
      gsap.set(img, { x: x - img.offsetWidth / 2, y: y - img.offsetHeight / 2, zIndex: next, rotation: lean });
      gsap.timeline()
        .fromTo(img, { scale: 0.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, ease: "expo.out" })
        .to(img, { y: "+=50", scale: 0.85, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, "+=0.25");
    };
    const leave = () => { last = null; };

    section.addEventListener("pointermove", move, { passive: true });
    section.addEventListener("pointerleave", leave);
    return () => {
      section.removeEventListener("pointermove", move);
      section.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(pictures);
    };
  }, [images]);

  return (
    <div className="trail" ref={ref} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- the addresses are already optimised */}
      {images.map((src) => <img key={src} src={src} alt="" loading="lazy" decoding="async" />)}
    </div>
  );
}
