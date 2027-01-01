"use client";

import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

type Link = { label: string; href: string };
const ext = { target: "_blank", rel: "noreferrer" };
const to = (href: string) => (/^https?:/.test(href) ? { href, ...ext } : { href });

/** The bar at the top: marks the section you're in, and opens as a full screen menu on phones. */
export default function Header({ name, items, hire }: { name: string; items: Link[]; hire: Link | null }) {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const targets = items.map((i) => i.href).filter((h) => h.startsWith("#")).join();

  useEffect(() => {
    const sections = targets.split(",").filter(Boolean).map((h) => document.getElementById(h.slice(1))).filter((x) => x !== null);
    // A section is current while it crosses a line just above the middle of the screen
    const watch = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) setActive(`#${e.target.id}`);
        else setActive((now) => (now === `#${e.target.id}` ? "" : now));
      }
    }, { rootMargin: "-42% 0px -57% 0px" });
    sections.forEach((s) => watch.observe(s));
    return () => watch.disconnect();
  }, [targets]);

  // Only there at the top of the page (or while the keyboard is in it, see globals.css)
  useEffect(() => {
    const look = () => setAway(scrollY > 60);
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const rest = document.querySelectorAll<HTMLElement>("#top, main, footer, .to-top");
    root.classList.add("menu-open"); // SmoothScroll holds the page still meanwhile
    rest.forEach((el) => { el.inert = true; });
    menu.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const wide = matchMedia("(min-width: 861px)");
    const close = () => setOpen(false);
    addEventListener("keydown", key);
    wide.addEventListener("change", close);
    return () => {
      root.classList.remove("menu-open");
      rest.forEach((el) => { el.inert = false; });
      removeEventListener("keydown", key);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  const links = (className: string) => items.map((i) => (
    <a key={i.label} className={className} {...to(i.href)} aria-current={active === i.href ? "true" : undefined} onClick={() => setOpen(false)}>{i.label}</a>
  ));

  return (
    <div className={away && !open ? "bar away" : "bar"}>
      <div className="bar-in">
        <a href="#top" className="brand">{name}</a>
        <nav className="links" aria-label="Main">{links("link")}</nav>
        {hire && <a className="btn sun hire" {...to(hire.href)}>{hire.label}</a>}
        <ThemeToggle />
        <button type="button" ref={button} className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <i /><i />
        </button>
      </div>
      <div id="menu" className={open ? "menu open" : "menu"} ref={menu} inert={!open}>
        <nav aria-label="Menu">{links("")}{hire && <a {...to(hire.href)} onClick={() => setOpen(false)}>{hire.label}</a>}</nav>
      </div>
    </div>
  );
}
