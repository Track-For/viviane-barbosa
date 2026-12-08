"use client";

import { useEffect, useRef } from "react";

import { afterLoadIdle } from "@/lib/gsap";

/**
 * "Luz que respira" sobre a foto do hero, em WebGL puro (sem three.js).
 * - Luz de janela com cáusticas suaves (fbm + domain warping, base: LakeShader do Carro de Boi)
 * - Brilho pulsa no ritmo de uma respiração lenta (4 s inspira, 6 s expira)
 * - Ondas de luz no toque/clique e ao mover o mouse; sem ponteiro, um "dedo invisível" passeia sozinho
 * - Desenhado em cinza médio e misturado com `mix-blend-mode: soft-light`: só ilumina, nunca apaga a foto
 * - Liga depois do load, pausa fora da tela e com a aba oculta, 1 quadro com movimento reduzido
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uBreath;
uniform vec2 uPointer;
uniform float uScroll;
uniform vec4 uRipples[8];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 q = vec2(vUv.x * aspect, vUv.y);

  vec2 disp = vec2(0.0);
  float ring = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 r = uRipples[i];
    if (r.w <= 0.0) continue;
    vec2 d = q - r.xy;
    float dist = length(d);
    float radius = r.z * 0.28;
    float w = exp(-pow((dist - radius) * 14.0, 2.0)) * r.w * exp(-r.z * 1.1);
    disp += normalize(d + 1e-4) * w * 0.03;
    ring += w;
  }

  vec2 pm = vec2((uPointer.x * 0.5 + 0.5) * aspect, uPointer.y * 0.5 + 0.5);
  float pd = length(q - pm);
  disp += (q - pm) * exp(-pd * 6.0) * 0.04;

  vec2 w = q + disp;
  float t = uTime * 0.035;
  vec2 flow = vec2(fbm(w * 1.6 + vec2(t, -t * 0.6)), fbm(w * 1.6 + vec2(-t * 0.7, t) + 4.1));
  float n = fbm(w * vec2(1.2, 2.4) + flow * 1.4 + vec2(0.0, t * 1.2));

  // luz de janela vinda do alto à direita, que respira
  float window = exp(-pow((q.x - 0.78 * aspect) * 1.6, 2.0)) * smoothstep(0.1, 1.0, vUv.y);
  float caustic = pow(1.0 - abs(sin(n * 13.0)), 10.0);

  float light = 0.5;
  light += window * (0.08 + uBreath * 0.07);
  light += caustic * (0.025 + window * 0.11) * (0.7 + uBreath * 0.5);
  light += ring * 0.16;
  light += exp(-pd * 4.0) * 0.06;
  light -= (1.0 - smoothstep(0.0, 0.55, vUv.y)) * 0.05;
  light -= uScroll * 0.08;
  light += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;

  // tom quente (creme) nas luzes, levemente sálvia nas sombras
  vec3 col = vec3(light) + vec3(0.02, 0.012, -0.012) * (light - 0.5) * 6.0;
  gl_FragColor = vec4(col, 1.0);
}`;

type Ripple = { x: number; y: number; born: number; strength: number };

export function BreathShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let dispose: void | (() => void);

    const setup = (): void | (() => void) => {
      const canvas = canvasRef.current;
      const found = canvas?.closest("section") as HTMLElement | null;
      if (!canvas || !found) return;
      const host: HTMLElement = found;
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;

      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const u = {
        res: gl.getUniformLocation(prog, "uRes"),
        time: gl.getUniformLocation(prog, "uTime"),
        breath: gl.getUniformLocation(prog, "uBreath"),
        pointer: gl.getUniformLocation(prog, "uPointer"),
        scroll: gl.getUniformLocation(prog, "uScroll"),
        ripples: gl.getUniformLocation(prog, "uRipples"),
      };

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const compact = innerWidth < 820;
      const scale = (compact ? 0.45 : 0.6) * Math.min(devicePixelRatio || 1, 1.5);

      const resize = () => {
        canvas.width = Math.max(1, Math.round(host.clientWidth * scale));
        canvas.height = Math.max(1, Math.round(host.clientHeight * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(host);

      const ripples: Ripple[] = [];
      const pointer = { x: 0.5, y: 0.2 };
      const target = { x: 0.5, y: 0.2 };
      let pointerInside = false;
      let lastRipple = 0;
      let autoFrom = { x: 0.5, y: 0.2 };
      let autoTo = { x: -0.2, y: 0.3 };
      let autoStart = performance.now();
      let autoDur = 4200;
      const start = performance.now();
      const now = () => (performance.now() - start) / 1000;

      const addRipple = (clientX: number, clientY: number, strength: number) => {
        const rect = host.getBoundingClientRect();
        const ux = (clientX - rect.left) / rect.width;
        const uy = 1 - (clientY - rect.top) / rect.height;
        ripples.push({ x: ux * (rect.width / rect.height), y: uy, born: now(), strength });
        if (ripples.length > 8) ripples.shift();
      };
      const onMove = (e: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        target.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        target.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        pointerInside = true;
        const t = performance.now();
        if (e.pointerType === "mouse" && t - lastRipple > 220) {
          lastRipple = t;
          addRipple(e.clientX, e.clientY, 0.35);
        }
      };
      const onDown = (e: PointerEvent) => addRipple(e.clientX, e.clientY, 1.1);
      const onLeave = () => {
        pointerInside = false;
        autoFrom = { ...pointer };
        autoStart = performance.now();
      };
      host.addEventListener("pointermove", onMove, { passive: true });
      host.addEventListener("pointerdown", onDown, { passive: true });
      host.addEventListener("pointerleave", onLeave);

      let visible = true;
      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) loop();
      });
      io.observe(host);

      const rippleData = new Float32Array(32);
      let raf = 0;
      let prev = performance.now();
      let nextAuto = 2;

      function draw() {
        const t = now();
        const p = performance.now();
        const dt = Math.min((p - prev) / 1000, 0.05);
        prev = p;

        if (!pointerInside) {
          const k = Math.min(1, (p - autoStart) / autoDur);
          const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          target.x = autoFrom.x + (autoTo.x - autoFrom.x) * e;
          target.y = autoFrom.y + (autoTo.y - autoFrom.y) * e;
          if (k >= 1) {
            autoFrom = { ...autoTo };
            autoTo = { x: Math.random() * 1.6 - 0.8, y: Math.random() * 1.2 - 0.5 };
            autoStart = p;
            autoDur = 3600 + Math.random() * 2400;
          }
          if (t > nextAuto) {
            nextAuto = t + 3.5 + Math.random() * 2.5;
            const rect = host.getBoundingClientRect();
            addRipple(
              rect.left + rect.width * (0.15 + Math.random() * 0.7),
              rect.top + rect.height * (0.4 + Math.random() * 0.5),
              0.6,
            );
          }
        }
        const s = 1 - Math.exp(-dt * 5);
        pointer.x += (target.x - pointer.x) * s;
        pointer.y += (target.y - pointer.y) * s;

        rippleData.fill(0);
        ripples.forEach((r, i) => {
          rippleData[i * 4] = r.x;
          rippleData[i * 4 + 1] = r.y;
          rippleData[i * 4 + 2] = t - r.born;
          rippleData[i * 4 + 3] = t - r.born < 4 ? r.strength : 0;
        });

        // respiração: 4 s inspirando, 6 s expirando
        const cycle = t % 10;
        const breath = cycle < 4 ? Math.sin((cycle / 4) * Math.PI * 0.5) : Math.cos(((cycle - 4) / 6) * Math.PI * 0.5);

        const rect = host.getBoundingClientRect();
        const scrolled = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));

        gl!.uniform2f(u.res, canvas!.width, canvas!.height);
        gl!.uniform1f(u.time, t);
        gl!.uniform1f(u.breath, reduced ? 0.5 : breath);
        gl!.uniform2f(u.pointer, pointer.x, pointer.y);
        gl!.uniform1f(u.scroll, scrolled);
        gl!.uniform4fv(u.ripples, rippleData);
        gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
      }

      function loop() {
        cancelAnimationFrame(raf);
        if (reduced) {
          draw();
          return;
        }
        const tick = () => {
          if (!visible || document.hidden) return;
          draw();
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }
      const onVis = () => !document.hidden && loop();
      document.addEventListener("visibilitychange", onVis);
      loop();
      canvas.dataset.ready = "true";

      return () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        document.removeEventListener("visibilitychange", onVis);
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerdown", onDown);
        host.removeEventListener("pointerleave", onLeave);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };

    const cancel = afterLoadIdle(() => {
      dispose = setup();
    });
    return () => {
      cancel();
      dispose?.();
    };
  }, []);

  return <canvas ref={canvasRef} className="breath-canvas" aria-hidden="true" />;
}
