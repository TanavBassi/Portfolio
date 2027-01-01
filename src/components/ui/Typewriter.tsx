"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

// No fallback role list here on purpose — this always comes from the
// hero content in the database (HeroSection fetches it via readSection
// and passes it down). If this ever renders with an empty array, that's
// a content-editing problem to fix in /admin/hero, not something to
// paper over with hardcoded text in the component.
export default function Typewriter({ roles }: { roles: string[] }) {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (roles.length === 0) return;
    let roleIndex = 0;

    const animate = () => {
      const text = roles[roleIndex];
      const state = { count: 0 };

      gsap.to(state, {
        count: text.length,
        duration: 1.5,
        ease: "none",
        snap: { count: 1 },

        onUpdate: () => {
          if (textRef.current) {
            textRef.current.textContent = text.slice(
              0,
              Math.round(state.count)
            );
          }
        },

        onComplete: () => {
          gsap.delayedCall(1.5, deleteText);
        },
      });
    };

    const deleteText = () => {
      const text = roles[roleIndex];
      const state = { count: text.length };

      gsap.to(state, {
        count: 0,
        duration: 0.8,
        ease: "none",
        snap: { count: 1 },

        onUpdate: () => {
          if (textRef.current) {
            textRef.current.textContent = text.slice(
              0,
              Math.round(state.count)
            );
          }
        },

        onComplete: () => {
          roleIndex = (roleIndex + 1) % roles.length;

          gsap.delayedCall(0.3, animate);
        },
      });
    };

    animate();
  }, [roles]);

  return (
    <h1 className="font-heading text-2xl sm:text-3xl md:text-4xl font-bold tracking-[-0.02em]">

      <span
        ref={textRef}
        className="w-fit bg-linear-to-r from-blue-500 to-teal-500 bg-clip-text text-transparent"
      />
      <span className="ml-1 text-white/50 animate-[blink_1s_step-end_infinite]">|</span>
    </h1>
  );
}
