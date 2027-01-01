"use client";

import { useEffect, useRef } from "react";
import { whenNear } from "@/lib/when-near";

// The line, drawn for a 1440 x 800 screen and scaled to cover any other
const LINE = "M-60 560C130 540 170 190 400 150S640 560 860 500 1060 90 1260 150 1400 470 1520 520";
const W = 1440;
const H = 800;
const STEP = 3; // distance between the points kept along the line
const SPEED = 46; // drawing units a second
const SIZE = 42;
const GAP = 16;

type Glyph = { char: string; at: number; width: number; mark: boolean };

/**
 * Words that flow along a curved line behind the section they sit in. Drawn on a canvas:
 * the same thing in SVG makes the browser lay the text out again on every frame.
 */
export default function PathText({ text }: { text: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const words = text.trim();

  useEffect(() => {
    if (!ref.current) return;
    return whenNear(ref.current, () => {
    const canvas = ref.current;
    const box = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !box || !ctx || !words) return;
    const moves = matchMedia("(prefers-reduced-motion: no-preference)").matches;

    // Look the line up once: where each point is, and which way it faces
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", LINE);
    const length = path.getTotalLength();
    const points: [x: number, y: number, cos: number, sin: number][] = [];
    for (let d = 0; d <= length; d += STEP) {
      const p = path.getPointAtLength(d);
      const q = path.getPointAtLength(Math.min(length, d + 1));
      const o = d + 1 > length ? path.getPointAtLength(d - 1) : p;
      const angle = Math.atan2(q.y - o.y, q.x - o.x);
      points.push([p.x, p.y, Math.cos(angle), Math.sin(angle)]);
    }

    let glyphs: Glyph[] = [];
    let unit = 0; // length of the words once
    let font = "";
    let ink = "";
    let accent = "";
    let scale = 1, left = 0, top = 0;
    let fade: CanvasGradient;
    let frame = 0, at = 0, last = 0, seen = false;

    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = font;
      ctx.textAlign = "center";
      for (let start = -at; start < length; start += unit) {
        for (const g of glyphs) {
          const p = points[Math.round((start + g.at + g.width / 2) / STEP)];
          if (!p) continue;
          const [x, y, cos, sin] = p;
          ctx.setTransform(cos * scale, sin * scale, -sin * scale, cos * scale, x * scale + left, y * scale + top);
          ctx.fillStyle = g.mark ? accent : ink;
          ctx.fillText(g.char, 0, 0);
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    const tick = (now: number) => {
      at = (at + (SPEED * Math.min(now - last, 60)) / 1000) % unit;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (!unit || !seen) return;
      draw();
      if (!moves) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const colours = () => {
      const css = getComputedStyle(box);
      ink = css.getPropertyValue("--path-text").trim();
      accent = css.getPropertyValue("--accent").trim();
    };
    const measure = () => {
      const ratio = Math.min(devicePixelRatio, 1.5);
      const w = box.clientWidth * ratio;
      const h = box.clientHeight * ratio;
      canvas.width = w;
      canvas.height = h;
      scale = Math.max(w / W, h / H);
      left = (w - W * scale) / 2;
      top = (h - H * scale) / 2;
      fade = ctx.createLinearGradient(0, 0, 0, canvas.height);
      fade.addColorStop(0, "transparent");
      fade.addColorStop(0.15, "#000");
      fade.addColorStop(0.85, "#000");
      fade.addColorStop(1, "transparent");

      font = `800 ${SIZE}px ${getComputedStyle(document.body).fontFamily}`;
      ctx.font = font;
      glyphs = [];
      unit = 0;
      const add = (char: string, mark = false) => {
        const width = ctx.measureText(char).width;
        glyphs.push({ char, at: unit, width, mark });
        unit += width;
      };
      for (const char of words) add(char);
      unit += GAP;
      add("*", true);
      unit += GAP;
      run();
    };

    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
    const resize = new ResizeObserver(measure);
    const theme = new MutationObserver(() => { colours(); run(); });
    let stopped = false;
    document.fonts.ready.then(() => {
      if (stopped) return;
      colours();
      resize.observe(box);
      watch.observe(box);
      theme.observe(document.documentElement, { attributeFilter: ["data-theme", "data-palette"] });
    });
    return () => {
      stopped = true;
      watch.disconnect();
      resize.disconnect();
      theme.disconnect();
      cancelAnimationFrame(frame);
    };
    });
  }, [words]);

  return words ? <canvas className="path-text" ref={ref} aria-hidden="true" /> : null;
}
