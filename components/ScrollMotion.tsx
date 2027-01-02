"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { animate, stagger } from "animejs";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// Cards without a picture have nothing to zoom, and that's fine
gsap.config({ nullTargetWarn: false });

const MOTION = "(prefers-reduced-motion: no-preference)";
// Keep in step with the "pinned" media queries in globals.css
const PINNED = `${MOTION} and (min-width: 861px) and (min-height: 600px) and (orientation: landscape)`;
const FLOWING = `${MOTION} and (max-width: 860px), ${MOTION} and (max-height: 599px), ${MOTION} and (orientation: portrait)`;

// How long a project stays still before the next one starts to cover it, in screens
const HOLD = 0.35;
const SHRINK = 0.03; // how much smaller each card behind gets

/** Plays the small illustration inside a card, once. */
function playArt(card: Element) {
  const all = (s: string) => card.querySelectorAll(s);
  if (all(".art-attendance").length)
    animate(all(".bar-day i"), { scaleY: [0, 1], duration: 900, delay: stagger(90), ease: "outExpo" });
  if (all(".art-guardian").length)
    animate(all(".route li"), { opacity: [0, 1], translateX: [-24, 0], duration: 700, delay: stagger(160), ease: "outExpo" });
  if (all(".art-everbond").length) {
    animate(all(".pair i"), { translateX: (_: unknown, i?: number) => [i ? 90 : -90, 0], duration: 1100, ease: "outExpo" });
    animate(all(".msg"), { opacity: [0, 1], translateY: [18, 0], duration: 600, delay: stagger(350, { start: 500 }), ease: "outExpo" });
  }
}

/** Pins a row and moves it sideways while the page scrolls down. Lights the items in turn. */
function sideways(side: HTMLElement) {
  const track = side.querySelector<HTMLElement>(".track");
  const items = [...(track?.children ?? [])] as HTMLElement[];
  if (!track || !items.length) return () => {};
  side.classList.add("on");
  // Up to the last item plus the same margin as the first; decoration beyond it doesn't count
  const distance = () => {
    const end = items[items.length - 1];
    return Math.max(0, end.offsetLeft + end.offsetWidth + parseFloat(getComputedStyle(track).paddingRight) - document.documentElement.clientWidth);
  };
  const measure = () => { side.style.height = `${distance() + innerHeight * 1.25}px`; };
  measure();
  ScrollTrigger.addEventListener("refreshInit", measure);

  let middle = -1;
  const light = () => {
    const near = Math.round(Math.min(1, tl.time()) * (items.length - 1));
    if (near === middle) return;
    items[middle]?.classList.remove("lit");
    items[(middle = near)]?.classList.add("lit");
  };
  const tl: gsap.core.Timeline = gsap.timeline({ defaults: { ease: "none" }, onUpdate: light })
    .to(track, { x: () => -distance(), duration: 1 }, 0)
    .to(side.querySelector(".side-bar i"), { scaleX: 1, duration: 1 }, 0)
    .to({}, { duration: 0.12 }); // a short rest on the last one
  const st = ScrollTrigger.create({ trigger: side, start: "top top", end: "bottom bottom", animation: tl, scrub: true, invalidateOnRefresh: true, onRefresh: light, onUpdate: light });
  light();

  // Tabbing to an item brings it into view
  const onFocus = (e: FocusEvent) => {
    const li = items.find((x) => x.contains(e.target as Node));
    if (!li || !(e.target as Element).matches(":focus-visible")) return;
    side.querySelector(".side-view")!.scrollLeft = 0;
    const share = gsap.utils.clamp(0, 1, (li.offsetLeft - innerWidth * 0.2) / (distance() || 1));
    scrollTo({ top: st.start + (share / 1.12) * (st.end - st.start), behavior: "instant" });
  };
  side.addEventListener("focusin", onFocus);

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", measure);
    side.removeEventListener("focusin", onFocus);
    side.style.height = "";
    side.classList.remove("on");
    items.forEach((li) => li.classList.remove("lit"));
  };
}

/** Bunches a row of skills up on a string. They spread along it as you scroll down, and collapse again going up. */
function onString(list: HTMLElement) {
  const items = gsap.utils.toArray<HTMLElement>(list.children);
  const chips = items.map((li) => li.firstElementChild as HTMLElement);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "string");
  svg.setAttribute("aria-hidden", "true");
  const path = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"));
  list.append(svg);

  let rest: { x: number; y: number }[] = [];
  const measure = () => {
    rest = items.map((li) => ({ x: li.offsetLeft + li.offsetWidth / 2, y: li.offsetTop + li.offsetHeight / 2 }));
  };
  measure();
  const draw = () => {
    const at = chips.map((c, i) => ({ x: rest[i].x + Number(gsap.getProperty(c, "x")), y: rest[i].y + Number(gsap.getProperty(c, "y")) }));
    // The looser the string, the more it sags between two skills
    path.setAttribute("d", at.map((p, i) => {
      if (!i) return `M${p.x} ${p.y}`;
      const q = at[i - 1];
      const slack = Math.max(0, Math.hypot(rest[i].x - rest[i - 1].x, rest[i].y - rest[i - 1].y) - Math.hypot(p.x - q.x, p.y - q.y));
      return `Q${(p.x + q.x) / 2} ${(p.y + q.y) / 2 + Math.min(70, slack * 0.8)} ${p.x} ${p.y}`;
    }).join(""));
  };
  gsap.fromTo(chips, {
    x: (i) => items[0].offsetLeft - items[i].offsetLeft + i * 9,
    y: (i) => items[0].offsetTop - items[i].offsetTop,
    rotation: (i) => (i % 2 ? 7 : -7),
  }, {
    x: 0, y: 0, rotation: 0, ease: "power1.out", stagger: 0.04, onUpdate: draw,
    scrollTrigger: { trigger: list, start: "top 94%", end: "top 58%", scrub: 0.3, invalidateOnRefresh: true, onRefresh: () => { measure(); draw(); } },
  });
  draw();
  return () => svg.remove();
}

/** Everything that moves with the scroll. Without it, or with reduced motion, the page is plain and complete. */
export default function ScrollMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    const each = (selector: string, run: (el: HTMLElement) => void) => gsap.utils.toArray<HTMLElement>(selector).forEach(run);

    mm.add(MOTION, () => {
      // Headings drop in line by line and bounce as they land
      each("main h2:not(.sr), .more, footer h2", (h) => {
        SplitText.create(h, {
          type: "lines", mask: "lines", linesClass: "line", autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, {
            yPercent: -115, duration: 1.25, stagger: 0.12, ease: "bounce.out",
            scrollTrigger: { trigger: h, start: "top 88%", once: true },
          }),
        });
      });

      // Each skill heading slides in from the side and bounces to a stop
      each(".tech-row h3", (h) => {
        gsap.from(h, { x: () => -innerWidth * 0.45, autoAlpha: 0, duration: 1.3, ease: "bounce.out", scrollTrigger: { trigger: h.parentElement, start: "top 86%", once: true } });
      });
      const unstring = gsap.utils.toArray<HTMLElement>(".tech-row ul").map(onString);

      // The large sentence lights up word by word
      each(".statement", (p) => {
        SplitText.create(p, {
          type: "words", autoSplit: true, aria: "none",
          onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.3 }, {
            opacity: 1, stagger: 0.1, ease: "none",
            scrollTrigger: { trigger: p, start: "top 82%", end: "bottom 48%", scrub: 0.5 },
          }),
        });
      });

      // Pictures are uncovered from the bottom while they settle
      each(".wipe", (el) => {
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top 82%", once: true } })
          .fromTo(el, { clipPath: "inset(100% 0% 0% 0% round 21px)" }, { clipPath: "inset(0% 0% 0% 0% round 21px)", duration: 1.3, ease: "expo.inOut", clearProps: "clipPath" })
          .from(el.firstElementChild, { scale: 1.18, duration: 1.6, ease: "expo.out", clearProps: "scale" }, 0.25);
      });

      // The experience line draws itself, and each job arrives as the light reaches it
      each(".xp", (xp) => {
        gsap.fromTo(xp, { "--drawn": 0 }, { "--drawn": 1, ease: "none", scrollTrigger: { trigger: xp, start: "top 62%", end: "bottom 62%", scrub: 0.4 } });
        xp.querySelectorAll(".xp > li").forEach((li) => {
          gsap.from(li.querySelectorAll(".xp-what > *, .xp-what li"), {
            x: 46, autoAlpha: 0, duration: 0.8, stagger: 0.07, ease: "power3.out",
            scrollTrigger: { trigger: li, start: "top 66%", once: true },
          });
          ScrollTrigger.create({ trigger: li, start: "top 62%", toggleClass: { targets: li, className: "reached" }, end: "max" });
        });
      });

      // Cards slide in one after another, each stopping beside the last
      each(".tiles", (list) => {
        const cards = gsap.utils.toArray<HTMLElement>(list.children);
        cards.forEach((card) => {
          const column = cards.filter((c) => c.offsetTop === card.offsetTop && c.offsetLeft < card.offsetLeft).length;
          gsap.from(card, { x: () => innerWidth * 0.7, autoAlpha: 0.1, ease: "power2.out", force3D: true, scrollTrigger: { trigger: card, start: `top ${100 - column * 9}%`, end: `top ${72 - column * 9}%`, scrub: true, invalidateOnRefresh: true } });
        });
      });

      // The steps climb into place
      each(".steps", (s) => {
        gsap.from(s.children, { y: 90, autoAlpha: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: s, start: "top 80%", once: true } });
      });
      return () => unstring.forEach((f) => f());
    });

    // Phones and upright tablets: cards scroll past normally
    mm.add(FLOWING, () => {
      each(".card", (card) => {
        ScrollTrigger.create({ trigger: card, start: "top 45%", once: true, onEnter: () => playArt(card) });
        const media = card.querySelector(".card-media");
        if (media) gsap.from(media, { clipPath: "inset(0% 0% 100% 0% round 15px)", duration: 1.1, ease: "expo.inOut", clearProps: "clipPath", scrollTrigger: { trigger: media, start: "top 86%", once: true } });
      });
    });

    // Larger screens: a torn edge travels up with the scroll and uncovers the next project,
    // which stays still behind it. Only transforms move, so it stays smooth.
    mm.add(PINNED, () => {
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
          tl.fromTo(card, { yPercent: 0, y: () => innerHeight }, { y: 0, duration: 1 }, t);
          tl.fromTo(card.querySelector(".card-in"), { y: () => -innerHeight }, { y: 0, duration: 1 }, t);
          tl.fromTo(card.querySelector(".torn"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.1 }, t + 0.9);
          for (let b = 0; b < i; b++) tl.to(cards[b], { scale: 1 - SHRINK * (i - b), duration: 1 }, t);
          tl.call(play, [card], t + 0.9);
          t += 1;
        }
        rests.push(t + HOLD / 2);
        t += HOLD;
      });
      tl.to({}, { duration: Math.max(0, t - tl.duration()) });

      stack.style.height = `${(t + 1) * 100}svh`;
      const st = ScrollTrigger.create({ trigger: stack, start: "top top", end: "bottom bottom", animation: tl, scrub: true, invalidateOnRefresh: true });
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

    // Larger screens: the live projects and the journey move sideways
    mm.add(PINNED, () => {
      const undo = gsap.utils.toArray<HTMLElement>(".side").map(sideways);
      ScrollTrigger.sort();
      return () => undo.forEach((f) => f());
    });
  });
  return null;
}
