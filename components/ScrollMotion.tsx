"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { animate, stagger } from "animejs";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const MOTION = "(prefers-reduced-motion: no-preference)";
// Keep in step with the "one card at a time" media query in globals.css
const ONE_AT_A_TIME = `${MOTION} and (min-width: 861px) and (min-height: 600px) and (orientation: landscape)`;

// How far you scroll for each step, in screens. Bigger is slower.
const HOLD = 0.8; // the front card stays still
const ENTER = 1.2; // the next card rises and settles on top
const SHRINK = 0.03; // how much smaller each card behind gets

/** Plays the small illustration inside a card, once. */
function playArt(card: Element) {
  const all = (s: string) => card.querySelectorAll(s);
  if (all(".art-attendance").length)
    animate(all(".bar i"), { scaleY: [0, 1], duration: 900, delay: stagger(90), ease: "outExpo" });
  if (all(".art-guardian").length)
    animate(all(".route li"), { opacity: [0, 1], translateX: [-24, 0], duration: 700, delay: stagger(160), ease: "outExpo" });
  if (all(".art-everbond").length) {
    animate(all(".pair i"), { translateX: (_: unknown, i?: number) => [i ? 90 : -90, 0], duration: 1100, ease: "outExpo" });
    animate(all(".msg"), { opacity: [0, 1], translateY: [18, 0], duration: 600, delay: stagger(350, { start: 500 }), ease: "outExpo" });
  }
}

/** Scroll effects: project cards, headings, and the small project illustrations. */
export default function ScrollMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION, () => {
      gsap.utils.toArray<HTMLElement>("main h2, footer h2").forEach((h) =>
        gsap.from(h, { yPercent: 60, autoAlpha: 0, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%" } }),
      );
    });

    // The journey's line draws itself as you scroll past it
    mm.add(MOTION, () => {
      gsap.utils.toArray<HTMLElement>(".timeline").forEach((t) =>
        gsap.fromTo(t, { "--drawn": 0 }, { "--drawn": 1, ease: "none", scrollTrigger: { trigger: t, start: "top 70%", end: "bottom 60%", scrub: 0.5 } }),
      );
    });

    // Phones and upright tablets: cards scroll past normally
    mm.add(`${MOTION} and (max-width: 860px), ${MOTION} and (max-height: 599px), ${MOTION} and (orientation: portrait)`, () => {
      gsap.utils.toArray<HTMLElement>(".card").forEach((card) =>
        ScrollTrigger.create({ trigger: card, start: "top 45%", once: true, onEnter: () => playArt(card) }),
      );
    });

    // Larger screens: each card lands on top of the last, like a deck
    mm.add(ONE_AT_A_TIME, () => {
      const stack = document.querySelector<HTMLElement>(".stack");
      if (!stack) return;
      stack.classList.add("on");
      const cards = gsap.utils.toArray<HTMLElement>(".card");
      const played = new Set<Element>();
      const play = (card: Element) => {
        if (played.has(card)) return;
        played.add(card);
        playArt(card);
      };
      const rests: number[] = []; // where each card is still

      const tl = gsap.timeline({ defaults: { ease: "none" } });
      let t = 0;
      cards.forEach((card, i) => {
        if (i) {
          tl.fromTo(card, { y: 0, yPercent: 125 }, { yPercent: 0, duration: ENTER, ease: "sine.out" }, t);
          for (let b = 0; b < i; b++)
            tl.to(cards[b], { scale: 1 - SHRINK * (i - b), duration: ENTER, ease: "sine.out" }, t);
          tl.call(play, [card], t + ENTER * 0.35);
          t += ENTER;
        }
        rests.push(t + HOLD / 2);
        t += HOLD;
      });
      tl.to({}, { duration: Math.max(0, t - tl.duration()) });

      stack.style.height = `${(t + 1) * 100}svh`;
      const st = ScrollTrigger.create({ trigger: stack, start: "top top", end: "bottom bottom", animation: tl, scrub: 0.6 });
      ScrollTrigger.create({ trigger: stack, start: "top 55%", once: true, onEnter: () => play(cards[0]) });

      // Tabbing to a link inside a card brings that card into view
      const onFocus = (e: FocusEvent) => {
        const i = cards.findIndex((c) => c.contains(e.target as Node));
        if (i < 0 || !(e.target as Element).matches(":focus-visible")) return;
        scrollTo({ top: st.start + (rests[i] / t) * (st.end - st.start), behavior: "instant" });
      };
      stack.addEventListener("focusin", onFocus);

      return () => {
        stack.removeEventListener("focusin", onFocus);
        stack.style.height = "";
        stack.classList.remove("on");
      };
    });

    // Larger screens: the projects you can try move sideways while the page scrolls down
    mm.add(ONE_AT_A_TIME, () => {
      const side = document.querySelector<HTMLElement>(".side");
      const track = side?.querySelector<HTMLElement>(".grid");
      if (!side || !track) return;
      side.classList.add("on");
      const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
      const measure = () => { side.style.height = `${distance() + innerHeight * 1.25}px`; };
      measure();
      ScrollTrigger.addEventListener("refreshInit", measure);

      const tl = gsap.timeline({ defaults: { ease: "none" } })
        .to(track, { x: () => -distance(), duration: 1 }, 0)
        .to(".side-bar i", { scaleX: 1, duration: 1 }, 0)
        .to({}, { duration: 0.12 }); // a short rest on the last one
      const st = ScrollTrigger.create({ trigger: side, start: "top top", end: "bottom bottom", animation: tl, scrub: 0.6, invalidateOnRefresh: true });

      // Tabbing to a project brings it into view
      const onFocus = (e: FocusEvent) => {
        const li = (e.target as Element).closest("li");
        if (!li || !(e.target as Element).matches(":focus-visible")) return;
        side.scrollLeft = 0;
        side.querySelector(".side-view")!.scrollLeft = 0;
        const share = Math.min(1, Math.max(0, (li.offsetLeft - innerWidth * 0.2) / (distance() || 1)));
        scrollTo({ top: st.start + (share / 1.12) * (st.end - st.start), behavior: "instant" });
      };
      side.addEventListener("focusin", onFocus);

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", measure);
        side.removeEventListener("focusin", onFocus);
        side.style.height = "";
        side.classList.remove("on");
      };
    });
  });
  return null;
}
