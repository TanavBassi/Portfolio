"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, stagger } from "animejs";

const WORDS = ["CODE", "BUILD", "TEST", "SHIP"];
// Where each letter of TANAV flies in from, as a share of the screen: x, y, rotation
const FROM = [[-1, 0, -50], [-0.35, -1, 35], [0, 1.1, -25], [0.35, -1, -35], [1, 0, 50]];
const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Loading screen, then the opening screen's entrance. app/layout.tsx turns it on with html.ld. */
export default function Loader({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!el || !root.classList.contains("ld")) return;

    let stopped = false;
    const $ = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const letters = [...el.querySelectorAll<HTMLElement>(".ld-name span")];

    // anime.js brings the counter in
    const enter = animate(letters, { translateY: ["110%", "0%"], duration: 800, delay: stagger(55), ease: "outExpo" });

    // The label scrambles into a new word every so often
    let word = 0;
    const scramble = setInterval(() => {
      const next = WORDS[++word % WORDS.length];
      const state = { n: 0 };
      gsap.to(state, {
        n: next.length, duration: 0.25, ease: "none",
        onUpdate: () => {
          $(".ld-word").textContent = [...next].map((c, i) => (i < state.n ? c : AZ[(Math.random() * 26) | 0])).join("");
        },
      });
    }, 420);

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out", duration: 1.2 } })
        // 1. the letters of the name, each from its own direction
        .from(".name-l", {
          x: (i) => FROM[i % 5][0] * innerWidth,
          y: (i) => FROM[i % 5][1] * innerHeight,
          rotation: (i) => FROM[i % 5][2],
          stagger: 0.09, duration: 1.15,
        }, 0)
        .from(".ridge", { yPercent: 40 }, 0)
        // 2. then the portrait slides up from the bottom
        .from(".portrait-in", { yPercent: 105, duration: 1.3 }, 1.05)
        // 3. then the text
        .from(".nav, .hero-copy > *, .facts", { autoAlpha: 0, y: 24, stagger: 0.07, duration: 0.8 }, 1.6);

      const progress = { p: 0 };
      const show = () => {
        const count = String(Math.round(progress.p * 100)).padStart(3, "0");
        $(".ld-bar i").style.transform = `scaleX(${progress.p})`;
        letters.forEach((l, i) => {
          const t = Math.min(1, Math.max(0, progress.p * (letters.length + 1) - i));
          l.textContent = count[i];
          l.style.fontWeight = String(Math.round(300 + 200 * t));
        });
      };
      show();

      const fill = gsap.to(progress, { p: 0.9, duration: 1.1, ease: "power2.inOut", onUpdate: show });
      const assets = Promise.all([
        document.fonts.ready,
        document.querySelector<HTMLImageElement>(".portrait img")?.decode().catch(() => {}),
        fill.then(),
      ]);
      const limit = new Promise((r) => setTimeout(r, 3500));

      Promise.race([assets, limit]).then(() => {
        if (stopped) return;
        fill.kill();
        clearInterval(scramble);
        ctx.add(() => {
          gsap.timeline({ onComplete: () => ScrollTrigger.refresh() })
            .to(progress, { p: 1, duration: 0.3, onUpdate: show })
            .add(() => { $(".ld-word").textContent = "READY"; })
            .to(letters, { yPercent: -120, stagger: 0.03, duration: 0.45, ease: "power3.in" }, "+=0.12")
            .to(el, { yPercent: -100, borderRadius: "0 0 48px 48px", duration: 0.9, ease: "expo.inOut" }, "-=0.25")
            .add(() => { intro.play(); }, "-=0.55")
            .add(() => root.classList.remove("ld"));
        });
      });
    });

    return () => {
      stopped = true;
      clearInterval(scramble);
      enter.revert();
      ctx.revert();
    };
  }, []);

  return (
    <div className="loader" ref={ref} aria-hidden="true">
      <div className="ld-top"><span>{name}</span><span className="ld-word">CODE</span></div>
      <div>
        <div className="ld-name"><span>0</span><span>0</span><span>0</span></div>
        <div className="ld-bar"><i /></div>
      </div>
    </div>
  );
}
