"use client";

import { useEffect, useRef } from "react";

/** How far down the page you are: a line along the top, and a dial that takes you back up. */
export default function Progress() {
  const line = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let frame = 0;
    const show = () => {
      frame = 0;
      const all = document.documentElement.scrollHeight - innerHeight;
      const p = all > 0 ? Math.min(1, scrollY / all) : 0;
      line.current?.style.setProperty("--p", p.toFixed(4));
      dial.current?.style.setProperty("--p", p.toFixed(4));
      dial.current?.classList.toggle("on", scrollY > innerHeight * 0.9);
    };
    const ask = () => { frame ||= requestAnimationFrame(show); };
    show();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <>
      <div className="progress" ref={line} aria-hidden="true" />
      <a className="to-top" ref={dial} href="#top" aria-label="Back to top">
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <circle className="marks" cx="30" cy="30" r="27" pathLength="60" />
          <circle className="done" cx="30" cy="30" r="27" pathLength="1" />
          <path d="M30 38V22M23 29l7-7 7 7" />
        </svg>
      </a>
    </>
  );
}
