"use client";

import { useEffect, useRef } from "react";
import type { PullEvent } from "./Pull";
import { whenNear } from "@/lib/when-near";
import Photo from "./Photo";

const SRC = "/images/tanav-hero.webp";
const W = 1086;
const H = 955;

const VERT = `attribute vec2 p; varying vec2 v;
void main(){ v = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }`;

// The face moves furthest, the hair and ears less, the shoulders not at all.
// That difference is what makes one flat drawing look like a turning head.
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D img; uniform vec2 pull;
void main(){
  float head = 1. - smoothstep(.5, 1., length((v - vec2(.53, .36)) / vec2(.38, .48)));
  head *= 1. - smoothstep(.5, .76, v.y);
  vec2 d = (v - vec2(.54, .43)) / vec2(.16, .2);
  float face = exp(-dot(d, d));
  vec2 shift = pull * vec2(.036, .028) * (head * .5 + face * .5);
  gl_FragColor = texture2D(img, v - shift);
}`;

/** The built-in drawing turns its head; an uploaded portrait just moves with the cursor. */
export default function Portrait({ image, name }: { image: string | null; name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    return whenNear(ref.current, () => {
    const canvas = ref.current;
    const hero = canvas?.closest<HTMLElement>("[data-pull]");
    const gl = canvas?.getContext("webgl", { premultipliedAlpha: true });
    if (!canvas || !hero || !gl) return; // the plain image stays visible

    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    const pull = gl.getUniformLocation(program, "pull");

    let ready = false;
    const draw = (x: number, y: number) => {
      if (!ready) return;
      gl.uniform2f(pull, x, y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const onPull = (e: Event) => draw((e as PullEvent).detail.x, (e as PullEvent).detail.y);
    const onLost = () => canvas.classList.remove("on");

    const img = new window.Image();
    img.onload = () => {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      for (const [k, val] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ]) gl.texParameteri(gl.TEXTURE_2D, k, val);
      ready = true;
      draw(0, 0);
      canvas.classList.add("on");
    };
    img.src = SRC;

    hero.addEventListener("pull", onPull);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      img.onload = null;
      hero.removeEventListener("pull", onPull);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
    });
  }, []);

  return (
    <div className="portrait">
      <div className="portrait-in">
        <Photo src={image || SRC} alt={`Portrait of ${name}`} className={image ? "own" : undefined} width={W} height={H} sizes="(max-width: 860px) 100vw, 45vw" />
        {!image && <canvas ref={ref} width={W} height={H} aria-hidden="true" />}
      </div>
    </div>
  );
}
