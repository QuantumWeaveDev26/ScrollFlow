"use client";

import React, { useEffect, useRef } from "react";

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float t = uTime * 0.16;
  vec2 drift = vec2(sin(t * 0.7) * 0.12, cos(t * 0.5) * 0.09);
  vec2 mShift = (uMouse - 0.5) * 0.08;

  float n1 = fbm(p * 1.9 + drift + mShift);
  float n2 = fbm(p * 3.1 - drift * 1.2 + vec2(n1 * 0.9, -n1 * 0.6));

  // Diagonal warm burnt amber glow on left, obsidian trough center, tide cerulean right
  float spreadX = mix(0.28, 0.56 * aspect * 0.62, smoothstep(0.55, 1.35, aspect));
  vec2 leftCenter = vec2(-spreadX, 0.14) + vec2(sin(t) * 0.06, cos(t * 0.8) * 0.06);
  vec2 rightCenter = vec2(spreadX, -0.08) + vec2(cos(t * 0.9) * 0.06, sin(t * 0.7) * 0.06);

  float dLeft = length((p - leftCenter) * vec2(0.88, 1.08) + (n2 - 0.5) * 0.38);
  float dRight = length((p - rightCenter) * vec2(0.88, 1.04) + (n1 - 0.5) * 0.42);

  float warmMask = smoothstep(1.12, 0.12, dLeft) * (0.62 + 0.38 * n2);
  float coolMask = smoothstep(1.18, 0.1, dRight) * (0.65 + 0.35 * n1);

  vec3 ink = vec3(0.027, 0.031, 0.039);
  vec3 amber = mix(vec3(0.56, 0.3, 0.12), vec3(0.84, 0.47, 0.19), n2);
  vec3 cerulean = mix(vec3(0.14, 0.38, 0.7), vec3(0.32, 0.74, 0.98), n1);
  vec3 foam = vec3(0.545, 0.953, 0.902);

  vec3 col = ink;
  col += amber * warmMask * 0.78;
  col += cerulean * coolMask * 0.82;
  col += foam * pow(coolMask, 2.8) * 0.28;

  // Pitch-black center diagonal trough for crisp hero headline contrast
  float trough = exp(-pow((p.x * 1.15 + p.y * 0.42 + (n1 - 0.5) * 0.24) * 2.2, 2.0));
  col = mix(col, ink * 0.85, trough * 0.66);

  // Fine drifting atmospheric dust specks
  vec2 grid = floor((uv + vec2(t * 0.018, -t * 0.012)) * vec2(140.0, 88.0));
  float starSeed = hash(grid);
  if (starSeed > 0.995) {
    vec2 cellUv = fract((uv + vec2(t * 0.018, -t * 0.012)) * vec2(140.0, 88.0)) - 0.5;
    float s = smoothstep(0.16, 0.0, length(cellUv));
    col += vec3(0.75, 0.92, 1.0) * s * (0.14 + 0.14 * sin(uTime * 1.4 + starSeed * 40.0));
  }

  // Fine film grain
  float grain = (hash(uv * uRes + fract(uTime * 7.13)) - 0.5) * 0.048;
  col += grain;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const onPointerMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouse.ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    if (gl) {
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      const prog = gl.createProgram();
      if (vs && fs && prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          const buf = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
            gl.STATIC_DRAW
          );
          const posLoc = gl.getAttribLocation(prog, "aPos");
          const uTime = gl.getUniformLocation(prog, "uTime");
          const uRes = gl.getUniformLocation(prog, "uRes");
          const uMouse = gl.getUniformLocation(prog, "uMouse");

          const start = performance.now();
          const render = (now: number) => {
            mouse.x += (mouse.tx - mouse.x) * 0.04;
            mouse.y += (mouse.ty - mouse.y) * 0.04;
            gl.useProgram(prog);
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.enableVertexAttribArray(posLoc);
            gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
            gl.uniform1f(uTime, (now - start) / 1000);
            gl.uniform2f(uRes, canvas.width, canvas.height);
            gl.uniform2f(uMouse, mouse.x, mouse.y);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            rafId = requestAnimationFrame(render);
          };
          rafId = requestAnimationFrame(render);

          return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("resize", resize);
            window.removeEventListener("pointermove", onPointerMove);
          };
        }
      }
    }

    // 2D Canvas atmospheric fallback
    const ctx = canvas.getContext("2d");
    const start = performance.now();
    const drawFallback = (now: number) => {
      if (!ctx) return;
      const w = canvas.width;
      const h = canvas.height;
      const t = (now - start) * 0.0005;

      ctx.fillStyle = "#07080a";
      ctx.fillRect(0, 0, w, h);

      const gLeft = ctx.createRadialGradient(
        w * (0.22 + Math.sin(t) * 0.04),
        h * (0.38 + Math.cos(t * 0.8) * 0.04),
        10,
        w * 0.22,
        h * 0.42,
        w * 0.45
      );
      gLeft.addColorStop(0, "rgba(194, 106, 40, 0.44)");
      gLeft.addColorStop(0.45, "rgba(138, 75, 31, 0.16)");
      gLeft.addColorStop(1, "rgba(7, 8, 10, 0)");
      ctx.fillStyle = gLeft;
      ctx.fillRect(0, 0, w, h);

      const gRight = ctx.createRadialGradient(
        w * (0.78 + Math.cos(t * 0.9) * 0.04),
        h * (0.54 + Math.sin(t * 0.7) * 0.04),
        10,
        w * 0.78,
        h * 0.54,
        w * 0.48
      );
      gRight.addColorStop(0, "rgba(70, 183, 255, 0.48)");
      gRight.addColorStop(0.42, "rgba(46, 125, 255, 0.18)");
      gRight.addColorStop(1, "rgba(7, 8, 10, 0)");
      ctx.fillStyle = gRight;
      ctx.fillRect(0, 0, w, h);

      rafId = requestAnimationFrame(drawFallback);
    };
    rafId = requestAnimationFrame(drawFallback);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
