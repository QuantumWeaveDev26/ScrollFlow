"use client";

import React, { useEffect, useRef, useState } from "react";
import {templateSite} from "@/lib/templateSite";
import {demoHtml} from "@/lib/libraryDemos";
import type { CatalogItem } from "@/data/catalog";

interface PreviewArtworkProps {
  item: CatalogItem;
  animate?: boolean;
  priority?: boolean; reference?:boolean;
}

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function ShaderCanvas({
  item,
  animate,
}: {
  item: CatalogItem;
  animate: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 480;
    const h = 300;
    canvas.width = w;
    canvas.height = h;

    const seed = hashSeed(item.slug);
    const [c0, c1, c2] = item.accent;
    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = animate ? (now - start) * 0.001 + (seed % 100) * 0.1 : (seed % 100) * 0.25;

      // Base backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, c0);
      bg.addColorStop(0.55, "#090b10");
      bg.addColorStop(1, c1 + "55");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      if (item.visualStyle === "shader-glass") {
        // Luminous purple/coral/amber refraction backdrop with glossy glass drops (matches Glass Drops)
        const g1 = ctx.createRadialGradient(w * 0.64, h * 0.24, 15, w * 0.62, h * 0.28, w * 0.62);
        g1.addColorStop(0, "#ff6b8b");
        g1.addColorStop(0.45, "#6b47c8");
        g1.addColorStop(1, "#0b0d14");
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        const g2 = ctx.createRadialGradient(w * 0.34, h * 0.56, 10, w * 0.34, h * 0.56, w * 0.38);
        g2.addColorStop(0, "rgba(245, 169, 98, 0.85)");
        g2.addColorStop(1, "rgba(245, 169, 98, 0)");
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);

        const orbs = [
          { x: 0.35 + Math.sin(t * 0.8) * 0.03, y: 0.3 + Math.cos(t * 0.7) * 0.03, r: 34 },
          { x: 0.26 + Math.cos(t * 0.6) * 0.025, y: 0.64 + Math.sin(t * 0.9) * 0.025, r: 39 },
          { x: 0.49 + Math.sin(t * 0.5) * 0.02, y: 0.62 + Math.cos(t * 0.8) * 0.025, r: 42 },
          { x: 0.71 + Math.cos(t * 0.7) * 0.03, y: 0.53 + Math.sin(t * 0.6) * 0.03, r: 52 },
          { x: 0.62 + Math.sin(t * 0.9) * 0.02, y: 0.31 + Math.cos(t * 0.5) * 0.02, r: 28 },
        ];
        for (const o of orbs) {
          const cx = o.x * w;
          const cy = o.y * h;
          const rg = ctx.createRadialGradient(cx - o.r * 0.3, cy - o.r * 0.32, o.r * 0.08, cx, cy, o.r);
          rg.addColorStop(0, "rgba(255,255,255,0.92)");
          rg.addColorStop(0.28, "rgba(255,214,225,0.58)");
          rg.addColorStop(0.76, "rgba(120,68,94,0.42)");
          rg.addColorStop(1, "rgba(255,255,255,0.12)");
          ctx.beginPath();
          ctx.arc(cx, cy, o.r, 0, Math.PI * 2);
          ctx.fillStyle = rg;
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.34)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      } else if (item.visualStyle === "shader-ascii") {
        ctx.fillStyle = "#06080c";
        ctx.fillRect(0, 0, w, h);
        const chars = " .:-=+*#%@";
        ctx.font = "11px Space Mono, monospace";
        const cols = 42;
        const rows = 20;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const nx = (c / cols - 0.5) * 2.2;
            const ny = (r / rows - 0.5) * 1.6;
            const dist = Math.hypot(nx, ny);
            const wave = Math.sin(dist * 7 - t * 2.2 + Math.atan2(ny, nx) * 2);
            const ring = Math.exp(-Math.pow((dist - 0.58) * 3.4, 2));
            const lum = Math.max(0, Math.min(1, ring * (0.55 + 0.45 * wave)));
            const idx = Math.floor(lum * (chars.length - 1));
            if (idx > 0) {
              ctx.fillStyle = lum > 0.68 ? c2 : c1;
              ctx.globalAlpha = 0.25 + lum * 0.75;
              ctx.fillText(chars[idx], 16 + c * 10.8, 22 + r * 14);
            }
          }
        }
        ctx.globalAlpha = 1;
      } else if (item.visualStyle === "shader-paper") {
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          const rad = 185 - i * 21;
          for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.15) {
            const wobble = Math.sin(a * 3 + t * 0.8 + i * 0.6) * 14;
            const x = w / 2 + Math.cos(a) * (rad + wobble) * 1.25;
            const y = h / 2 + Math.sin(a) * (rad * 0.72 + wobble * 0.7);
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fillStyle = `rgba(${28 + i * 16}, ${44 + i * 19}, ${64 + i * 22}, 0.92)`;
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = 16;
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      } else if (item.visualStyle === "shader-particles") {
        ctx.fillStyle = "#06070a";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 180; i++) {
          const arm = i % 3;
          const ratio = i / 180;
          const angle = ratio * 7.5 + arm * ((Math.PI * 2) / 3) + t * 0.45;
          const radius = 14 + ratio * 155;
          const x = w / 2 + Math.cos(angle) * radius * 1.15;
          const y = h / 2 + Math.sin(angle) * radius * 0.56;
          ctx.beginPath();
          ctx.arc(x, y, 1.3 + (1 - ratio) * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? c2 : c1;
          ctx.globalAlpha = 0.25 + (1 - ratio) * 0.75;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else if (item.visualStyle === "shader-light") {
        ctx.fillStyle = "#06070a";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 9; i++) {
          const x = (i / 8) * w + Math.sin(t + i) * 18;
          const grad = ctx.createLinearGradient(x, 0, x, h);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.5, i % 2 === 0 ? c1 + "66" : c2 + "55");
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.fillRect(x - 22, 0, 44, h);
        }
        const horizon = ctx.createRadialGradient(w * 0.5, h * 0.62, 5, w * 0.5, h * 0.62, w * 0.52);
        horizon.addColorStop(0, c2 + "cc");
        horizon.addColorStop(0.45, c1 + "44");
        horizon.addColorStop(1, "transparent");
        ctx.fillStyle = horizon;
        ctx.fillRect(0, 0, w, h);
      } else if (item.visualStyle === "shader-pixel") {
        const size = 16;
        for (let y = 0; y < h; y += size) {
          for (let x = 0; x < w; x += size) {
            const v =
              Math.sin(x * 0.025 + t * 1.4) * Math.cos(y * 0.03 - t * 1.1) * 0.5 + 0.5;
            ctx.fillStyle = v > 0.66 ? c2 : v > 0.36 ? c1 : "#0d121a";
            ctx.globalAlpha = 0.2 + v * 0.75;
            ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
          }
        }
        ctx.globalAlpha = 1;
      } else {
        // Smoke / Solid undulating wave bands
        for (let b = 0; b < 6; b++) {
          ctx.beginPath();
          const baseY = 55 + b * 36;
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 12) {
            const y =
              baseY +
              Math.sin(x * 0.014 + t * (1 + b * 0.14) + b) * 24 +
              Math.cos(x * 0.025 - t * 0.7) * 10;
            ctx.lineTo(x, y);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = b % 2 === 0 ? c1 + "38" : c2 + "28";
          ctx.fill();
          ctx.strokeStyle = b % 2 === 0 ? c2 + "66" : c1 + "55";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      if (animate) {
        raf = requestAnimationFrame(draw);
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [item, animate]);

  return (
    <canvas
      ref={ref}
      style={{ width: "100%", height: "100%", display: "block", objectFit: "cover" }}
    />
  );
}

function ProceduralScene({ item }: { item: CatalogItem }) {
  const [c0, c1, c2] = item.accent;

  if (item.kind === "ui") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `radial-gradient(90% 80% at 80% 0%, ${c1}30, #090b10 70%)`,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: "rgba(255,255,255,0.25)" }} />
            <span style={{ width: 7, height: 7, borderRadius: 99, background: "rgba(255,255,255,0.15)" }} />
            <span style={{ width: 7, height: 7, borderRadius: 99, background: "rgba(255,255,255,0.15)" }} />
          </div>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: 9,
              color: c2,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
            }}
          >
            {item.category}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "0.34fr 1fr", gap: 10, flex: 1 }}>
          <div
            style={{
              borderRadius: 10,
              background: "rgba(255,255,255,0.035)",
              border: "1px solid rgba(255,255,255,0.07)",
              padding: 10,
              display: "flex",
              flexDirection: "column",
              gap: 7,
            }}
          >
            <div style={{ height: 8, width: "75%", borderRadius: 4, background: c2 + "77" }} />
            <div style={{ height: 6, width: "60%", borderRadius: 4, background: "rgba(255,255,255,0.14)" }} />
            <div style={{ height: 6, width: "80%", borderRadius: 4, background: "rgba(255,255,255,0.09)" }} />
            <div style={{ height: 6, width: "55%", borderRadius: 4, background: "rgba(255,255,255,0.09)" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 7 }}>
              {["98.4%", "2.4x", "14.2k"].map((val, idx) => (
                <div
                  key={val}
                  style={{
                    borderRadius: 8,
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    padding: "8px 9px",
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700, color: idx === 0 ? c2 : "#f3f5f8" }}>
                    {val}
                  </div>
                  <div style={{ height: 4, width: "60%", marginTop: 5, borderRadius: 4, background: "rgba(255,255,255,0.12)" }} />
                </div>
              ))}
            </div>
            <div
              style={{
                flex: 1,
                borderRadius: 10,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.07)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <svg viewBox="0 0 260 80" preserveAspectRatio="none" style={{ width: "100%", height: "100%" }}>
                <path
                  d="M0 62 C 35 55, 65 28, 105 38 S 175 18, 215 24 L 260 12 L 260 80 L 0 80 Z"
                  fill={c1 + "28"}
                />
                <path
                  d="M0 62 C 35 55, 65 28, 105 38 S 175 18, 215 24 L 260 12"
                  fill="none"
                  stroke={c2}
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (item.kind === "components") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: `radial-gradient(75% 75% at 50% 45%, ${c1}2a, #080a0e 75%)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 14,
            borderRadius: 12,
            border: "1px dashed rgba(255,255,255,0.08)",
            pointerEvents: "none",
          }}
        />
        {item.category === "Button" ? (
          <div
            style={{
              padding: "12px 26px",
              borderRadius: 9999,
              background: `linear-gradient(110deg, ${c2}, ${c1})`,
              color: "#06080a",
              fontWeight: 700,
              fontSize: 13.5,
              boxShadow: `0 14px 36px -10px ${c1}99`,
            }}
          >
            {item.title} →
          </div>
        ) : item.category === "Navigation" ? (
          <div
            style={{
              display: "flex",
              gap: 6,
              padding: "6px 8px",
              borderRadius: 9999,
              background: "rgba(16,19,24,0.88)",
              border: "1px solid rgba(255,255,255,0.14)",
            }}
          >
            {["Work", "Studio", "Index", "About"].map((tab, i) => (
              <span
                key={tab}
                style={{
                  padding: "6px 12px",
                  borderRadius: 9999,
                  fontSize: 11.5,
                  background: i === 0 ? c2 : "transparent",
                  color: i === 0 ? "#06080a" : "#9aa2ad",
                  fontWeight: i === 0 ? 700 : 500,
                }}
              >
                {tab}
              </span>
            ))}
          </div>
        ) : item.category === "Input" ? (
          <div
            style={{
              width: "82%",
              padding: "11px 16px",
              borderRadius: 12,
              background: "rgba(11,13,16,0.92)",
              border: `1px solid ${c1}88`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 12.5,
              color: "#9aa2ad",
            }}
          >
            <span>Search {item.title.toLowerCase()}...</span>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: c2 }}>⌘K</span>
          </div>
        ) : (
          <div
            style={{
              width: "74%",
              padding: 16,
              borderRadius: 14,
              background: "rgba(16,19,24,0.86)",
              border: `1px solid ${c1}55`,
              boxShadow: `0 20px 44px -18px ${c1}66`,
            }}
          >
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, color: c2, letterSpacing: "0.14em" }}>
              {item.category.toUpperCase()}
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 800, marginTop: 4 }}>
              {item.title}
            </div>
            <div style={{ height: 5, width: "68%", borderRadius: 4, background: "rgba(255,255,255,0.14)", marginTop: 10 }} />
          </div>
        )}
      </div>
    );
  }

  // Templates & Sections rich editorial architectural art
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "relative",
        background: `radial-gradient(80% 75% at 75% 22%, ${c1}48, ${c0} 58%, #07080a 100%)`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 18,
        overflow: "hidden",
      }}
    >
      {/* Decorative orbital or horizon SVG */}
      <svg
        viewBox="0 0 400 250"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.55 }}
      >
        <defs>
          <linearGradient id={`g-${item.slug}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={c2} stopOpacity="0.65" />
            <stop offset="100%" stopColor={c1} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {item.is3D ? (
          <>
            <ellipse cx="220" cy="130" rx="120" ry="52" fill="none" stroke={`url(#g-${item.slug})`} strokeWidth="1.5" />
            <ellipse cx="220" cy="130" rx="82" ry="82" fill="none" stroke={c2} strokeOpacity="0.22" strokeWidth="1.2" />
            <circle cx="220" cy="130" r="44" fill={`url(#g-${item.slug})`} />
          </>
        ) : (
          <path
            d="M0 175 C 90 120, 175 215, 280 145 S 365 110, 400 135 L 400 250 L 0 250 Z"
            fill={`url(#g-${item.slug})`}
          />
        )}
      </svg>

      <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: 9.5,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: c2,
            background: "rgba(7,8,10,0.55)",
            padding: "4px 8px",
            borderRadius: 9999,
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          {item.category}
        </span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 9.5, color: "rgba(255,255,255,0.45)" }}>
          0{item.featuredRank}
        </span>
      </div>

      <div style={{ position: "relative", zIndex: 2 }}>
        <div
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.35rem, 2.3vw, 1.9rem)",
            fontWeight: 800,
            letterSpacing: "-0.03em",
            lineHeight: 0.96,
            color: "#f3f5f8",
            textShadow: "0 6px 24px rgba(0,0,0,0.65)",
          }}
        >
          {item.title}
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 11.5,
            color: "rgba(243,245,248,0.68)",
            display: "-webkit-box",
            WebkitLineClamp: 1,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.description}
        </div>
      </div>
    </div>
  );
}

function MiniSite({html,title,slug}:{html:string;title:string;slug?:string}){
 const ref=useRef<HTMLDivElement>(null)
 const [shown,show]=useState(false)
 useEffect(()=>{
 const el=ref.current!
 const observer=new ResizeObserver(([entry])=>{
 const w=entry.contentRect.width,h=entry.contentRect.height
 if(w&&h){el.style.setProperty("--scale",String(w/960));el.style.setProperty("--height",960*h/w+"px")}
 })
 const visible=new IntersectionObserver(([entry])=>show(entry.isIntersecting),{rootMargin:"600px"})
 visible.observe(el)
 observer.observe(el)
 return ()=>{observer.disconnect();visible.disconnect()}
 },[])
 return <div ref={ref} style={{position:"relative",width:"100%",height:"100%",overflow:"hidden",pointerEvents:"none"}} inert>
 {shown&&<iframe aria-hidden="true" tabIndex={-1} title={title+" editable layout"} sandbox="" loading="lazy" srcDoc={html} style={{width:960,maxWidth:"none",height:"var(--height,560px)",border:0,transformOrigin:"0 0",transform:"scale(var(--scale,.35))",pointerEvents:"none"}}/>}
 {shown&&slug&&<img alt="" loading="lazy" src={"/scene-previews/"+slug+".jpg"} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover"}} onError={e=>{e.currentTarget.hidden=true}}/>}
 </div>
}

export function PreviewArtwork({
  item,
  animate = false,
  priority = false, reference=false,
}: PreviewArtworkProps) {
  const [posterFailed, setPosterFailed] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const demo=demoHtml(item.slug)
  if(!reference && (demo||(item.kind==="templates" && !(item.githubUrl && !item.isCinematic))))return <MiniSite slug={demo?undefined:item.slug} title={item.title} html={demo||templateSite(item)} />
  // Shaders always shine best with live procedural canvas (or R2 poster if loaded & static)
  if (item.kind === "shaders" && (animate || !item.posterUrl || posterFailed)) {
    return <ShaderCanvas item={item} animate={animate} />;
  }

  // Render live R2 video when animated OR when poster is unavailable/404s (e.g., Rann Mahal, Ora)
  if (item.videoUrl && !videoFailed && (animate || !item.posterUrl || posterFailed)) {
    return (
      <video
        src={item.videoUrl}
        poster={posterFailed ? undefined : item.posterUrl}
        autoPlay
        muted
        loop
        playsInline
        preload={animate ? "auto" : "metadata"}
        onError={() => setVideoFailed(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    );
  }

  if (item.posterUrl && !posterFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={item.posterUrl}
        alt={`${item.title} preview`}
        loading={priority ? "eager" : "lazy"}
        onError={() => setPosterFailed(true)}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
    );
  }

  if (item.kind === "shaders") {
    return <ShaderCanvas item={item} animate={false} />;
  }

  return <ProceduralScene item={item} />;
}
