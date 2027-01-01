"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * A dot that trails the mouse. It takes the accent colour over cards, grows over links,
 * and shows the label of data-cursor items: inside it on cards, beside it on buttons.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const root = document.documentElement;
    const label = el.firstElementChild!;
    const x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    let seen = false;

    const move = (e: PointerEvent) => {
      if (!seen) {
        gsap.set(el, { x: e.clientX, y: e.clientY });
        root.classList.add("has-cursor");
        seen = true;
      }
      x(e.clientX); y(e.clientY);
      el.classList.add("on");
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element;
      const named = t.closest<HTMLElement>("[data-cursor]");
      if (named) label.textContent = named.dataset.cursor!;
      const beside = !!named && !named.matches(".tile");
      el.classList.toggle("tag", beside);
      el.classList.toggle("label", !!named && !beside);
      el.classList.toggle("link", !named && !!t.closest("a, button"));
      el.classList.toggle("over", !named && !t.closest("a, button") && !!t.closest(".shift"));
    };
    const leave = () => el.classList.remove("on");

    addEventListener("pointermove", move);
    document.addEventListener("pointerover", over);
    root.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      root.removeEventListener("pointerleave", leave);
      root.classList.remove("has-cursor");
    };
  }, []);

  return <div className="cursor" ref={ref} aria-hidden="true"><span /></div>;
}
