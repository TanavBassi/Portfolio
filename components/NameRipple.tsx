"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const RINGS = 4; // how many can spread at once
const PAD = 0.25; // room above and below the letters for them to bend into, as a share of their height
const PHOTO = "/images/name-texture.webp";

const VERT = `attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

// Each ring is (x, y, radius, strength) in pixels. Near its edge it pushes the picture in
// and out along the ring, like water, and adds a little light where the surface tips.
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D img; uniform vec2 size; uniform vec4 rings[${RINGS}];
void main(){
  vec2 at = v * size; vec2 shift = vec2(0.); float light = 0.;
  for (int i = 0; i < ${RINGS}; i++) {
    vec4 r = rings[i];
    vec2 away = at - r.xy; float d = max(length(away), .001);
    float k = (d - r.z) / 95.;
    float push = sin(k * 4.2) * exp(-k * k) * r.w;
    shift += away / d * push; light += push;
  }
  vec4 c = texture2D(img, (at - shift) / size);
  gl_FragColor = vec4(c.rgb * (1. + light * .009), c.a);
}`;

/**
 * Water rings in the giant name, from where the cursor moves over it or a finger taps it.
 * While a ring is moving, a canvas stands in for the letters: they are copied onto it
 * each frame exactly as the page shows them, then bent on the graphics card.
 */
export default function NameRipple() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest<HTMLElement>(".hero");
    const name = hero?.querySelector<HTMLElement>(".name-in");
    if (!canvas || !hero || !name || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const letters = [...name.querySelectorAll<HTMLElement>(".name-l")];

    // ---- graphics card
    let gl: WebGLRenderingContext | null = null;
    let uniforms: { size: WebGLUniformLocation | null; rings: WebGLUniformLocation | null } | null = null;
    let prepared = false;
    const prepare = () => { // on the first ripple, so a visit without one costs nothing
      prepared = true;
      gl = canvas.getContext("webgl", { premultipliedAlpha: true });
      if (!gl) return;
      const program = gl.createProgram();
      for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, code);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const p = gl.getAttribLocation(program, "p");
        gl.enableVertexAttribArray(p);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        for (const [k, val] of [
          [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
          [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        ]) gl.texParameteri(gl.TEXTURE_2D, k, val);
        uniforms = { size: gl.getUniformLocation(program, "size"), rings: gl.getUniformLocation(program, "rings") };
      }
    };

    // ---- a copy of the letters, drawn the way globals.css draws them (.name-l)
    const copy = document.createElement("canvas").getContext("2d")!;
    let sprites: HTMLCanvasElement[] = [];
    const photo = new window.Image();
    photo.src = PHOTO;
    let box = { w: 0, h: 0, pad: 0, ratio: 1 };
    let style = { font: "", tint: "", padX: 0, padY: 0, line: 0 };

    const measure = () => {
      const w = name.offsetWidth;
      const h = name.offsetHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      const pad = Math.round(h * PAD);
      box = { w, h: h + pad * 2, pad, ratio };
      canvas.style.cssText = `top:${name.offsetTop - pad}px;height:${box.h}px`;
      for (const c of [canvas, copy.canvas]) { c.width = w * ratio; c.height = box.h * ratio; }
      const css = getComputedStyle(letters[0]);
      style = {
        font: `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`,
        tint: css.getPropertyValue("--name-tint").trim(),
        padX: parseFloat(css.paddingLeft), padY: parseFloat(css.paddingTop), line: parseFloat(css.lineHeight),
      };
      gl?.viewport(0, 0, canvas.width, canvas.height);

      // Each letter is prepared once per ripple; after that only its place changes
      sprites = letters.map((l, i) => {
        const one = document.createElement("canvas").getContext("2d")!;
        const n = letters.length;
        const w = l.offsetWidth;
        const h = l.offsetHeight;
        one.canvas.width = Math.ceil(w * ratio);
        one.canvas.height = Math.ceil(h * ratio);
        one.scale(ratio, ratio);
        const pw = w * 5.6;
        const ph = h * 1.5;
        one.drawImage(photo, (w - pw) * (i / Math.max(1, n - 1)), (h - ph) * 0.5, pw, ph);
        one.globalCompositeOperation = "multiply";
        one.fillStyle = style.tint;
        one.fillRect(0, 0, w, h);
        one.globalCompositeOperation = "destination-in";
        one.font = style.font;
        const m = one.measureText("T");
        const up = m.fontBoundingBoxAscent;
        const down = m.fontBoundingBoxDescent;
        one.fillText(l.textContent ?? "", style.padX, style.padY + (style.line - up - down) / 2 + up);
        return one.canvas;
      });
    };

    const copyLetters = () => {
      const { ratio, pad } = box;
      copy.setTransform(1, 0, 0, 1, 0, 0);
      copy.clearRect(0, 0, copy.canvas.width, copy.canvas.height);
      letters.forEach((l, i) => {
        const w = l.offsetWidth;
        const h = l.offsetHeight;
        const cx = l.offsetLeft - name.offsetLeft + w / 2;
        const cy = l.offsetTop - name.offsetTop + pad + h / 2;
        copy.setTransform(ratio, 0, 0, ratio, 0, 0);
        copy.translate(cx, cy + Number(gsap.getProperty(l, "y")));
        copy.rotate((Number(gsap.getProperty(l, "rotation")) * Math.PI) / 180);
        copy.drawImage(sprites[i], -w / 2, -h / 2, w, h);
      });
    };

    // ---- rings
    const rings = Array.from({ length: RINGS }, () => ({ x: 0, y: 0, r: 0, a: 0, on: false }));
    const show = (on: boolean) => {
      canvas.classList.toggle("on", on);
      name.style.opacity = on ? "0" : "";
    };
    const render = () => {
      if (!gl || !uniforms) return;
      copyLetters();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy.canvas);
      gl.uniform2f(uniforms.size, box.w, box.h);
      gl.uniform4fv(uniforms.rings, rings.flatMap((r) => [r.x, r.y, r.r, r.a]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const tick = () => {
      render();
      if (rings.some((r) => r.on)) return;
      gsap.ticker.remove(tick);
      show(false);
    };
    const spread = (x: number, y: number) => {
      if (!prepared) prepare();
      const ring = rings.find((r) => !r.on);
      if (!ring || !uniforms || !photo.complete || !photo.naturalWidth) return;
      if (!rings.some((r) => r.on)) {
        measure();
        gsap.ticker.add(tick);
        render();
        show(true);
      }
      Object.assign(ring, { x, y: y + box.pad, r: 0, a: 0, on: true });
      gsap.timeline({ onComplete: () => { ring.on = false; ring.a = 0; } })
        .to(ring, { r: Math.max(700, box.w * 0.6), duration: 1.7, ease: "power1.out" }, 0)
        .to(ring, { a: 25, duration: 0.18, ease: "sine.out" }, 0)
        .to(ring, { a: 0, duration: 1.3, ease: "sine.inOut" }, 0.4);
    };

    const bob = (clientX: number) =>
      letters.forEach((l) => {
        const r = l.getBoundingClientRect();
        const away = Math.abs(clientX - (r.left + r.width / 2));
        const much = Math.max(0.25, 1 - away / innerWidth);
        gsap.timeline({ delay: away / 1500, defaults: { overwrite: "auto" } })
          .to(l, { y: -20 * much, rotation: 2.5 * much, duration: 0.22, ease: "sine.out" })
          .to(l, { y: 0, rotation: 0, duration: 1.1, ease: "elastic.out(1, 0.35)" });
      });

    // ---- where and when
    let last: { x: number; y: number; t: number } | null = null;
    const start = (e: PointerEvent, always: boolean) => {
      if (document.documentElement.classList.contains("ld")) return;
      const r = name.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { last = null; return; }
      const entered = !last;
      if (!always && last && (Math.hypot(e.clientX - last.x, e.clientY - last.y) < 130 || e.timeStamp - last.t < 380)) return;
      last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
      spread(e.clientX - r.left, e.clientY - r.top);
      if (entered || always) bob(e.clientX);
    };
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") start(e, false); };
    const down = (e: PointerEvent) => start(e, true);
    const leave = () => { last = null; };
    const resized = () => { if (rings.some((r) => r.on)) measure(); };

    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerdown", down, { passive: true });
    hero.addEventListener("pointerleave", leave);
    addEventListener("resize", resized);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerdown", down);
      hero.removeEventListener("pointerleave", leave);
      removeEventListener("resize", resized);
      gsap.ticker.remove(tick);
      gsap.killTweensOf([...rings, ...letters]);
      show(false);
    };
  }, []);

  return <canvas className="name-water" ref={ref} aria-hidden="true" />;
}
